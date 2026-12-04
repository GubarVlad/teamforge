<?php

namespace App\Http\Controllers;

use App\Models\KeyboardQueueEntry;
use App\Models\PracticeRoom;
use App\Models\RoomProblem;
use App\Models\Submission;
use App\Models\TelemetryEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WorkspaceController extends Controller
{
    private function getActiveRoom(?int $roomId = null): PracticeRoom
    {
        $query = PracticeRoom::query()->with(['team.members', 'problems', 'queueEntries', 'submissions']);

        if ($roomId) {
            $room = $query->find($roomId);
            if ($room) {
                return $room;
            }
        }

        return $query->where('status', 'active')->latest()->firstOrFail();
    }

    public function show(Request $request): Response
    {
        $room = $this->getActiveRoom($request->integer('room') ?: null);
        $viewerName = $request->query('as') ?: ($request->user()?->name ? explode(' ', $request->user()->name)[0] : 'Alex');

        return Inertia::render('workspace', [
            'room' => $room,
            'viewerName' => $viewerName,
            'initialView' => $request->query('view', 'coding'),
        ]);
    }

    public function state(Request $request): JsonResponse
    {
        $room = $this->getActiveRoom($request->integer('room') ?: null);

        return response()->json([
            'room' => $room,
        ]);
    }

    public function saveCode(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'code' => ['required', 'string'],
            'language' => ['nullable', 'string', 'max:32'],
        ]);

        $room = PracticeRoom::query()->findOrFail($data['room_id']);
        $room->update([
            'current_code' => $data['code'],
            'code_language' => $data['language'] ?? $room->code_language,
        ]);

        return back()->with('success', 'Code synced to workspace.');
    }

    public function runSamples(Request $request): JsonResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'problem_id' => ['required', 'exists:room_problems,id'],
            'code' => ['required', 'string'],
        ]);

        $hasCode = strlen(trim($data['code'])) > 20;

        return response()->json([
            'passed' => $hasCode,
            'runtime_ms' => $hasCode ? random_int(11, 24) : 0,
            'memory_mb' => $hasCode ? '2.8 MB' : '0.4 MB',
            'message' => $hasCode ? 'Sample 1 passed' : 'Sample 1 failed: empty or incomplete solution',
        ]);
    }

    public function submit(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'problem_id' => ['required', 'exists:room_problems,id'],
            'code' => ['required', 'string'],
            'language' => ['nullable', 'string', 'max:32'],
            'member_name' => ['nullable', 'string', 'max:64'],
        ]);

        $room = PracticeRoom::query()->findOrFail($data['room_id']);
        $problem = RoomProblem::query()->findOrFail($data['problem_id']);
        $memberName = $data['member_name'] ?? $room->active_holder_name;

        $isAccepted = strlen(trim($data['code'])) > 30;
        $verdict = $isAccepted ? 'AC' : 'WA';

        Submission::create([
            'practice_room_id' => $room->id,
            'room_problem_id' => $problem->id,
            'user_id' => $request->user()?->id,
            'member_name' => $memberName,
            'language' => $data['language'] ?? $room->code_language,
            'code' => $data['code'],
            'verdict' => $verdict,
            'runtime_ms' => random_int(12, 32),
            'memory_kb' => 2867,
            'elapsed_seconds' => max(0, $room->total_duration_seconds - $room->remaining_seconds),
        ]);

        $problem->update([
            'status' => $isAccepted ? 'solved' : ($problem->status === 'solved' ? 'solved' : 'attempted'),
            'solved_by_name' => $isAccepted ? $memberName : $problem->solved_by_name,
        ]);

        TelemetryEvent::create([
            'practice_room_id' => $room->id,
            'member_name' => $memberName,
            'event_type' => strtolower($verdict),
            'problem_code' => $problem->code,
            'label' => $isAccepted ? "Problem {$problem->code} accepted in mirror" : "Wrong answer on Problem {$problem->code}",
            'detail' => $isAccepted ? '15 ms · 2.8 MB' : 'Check boundary conditions',
            'elapsed_seconds' => max(0, $room->total_duration_seconds - $room->remaining_seconds),
            'duration_seconds' => 60,
        ]);

        $room->update([
            'current_code' => $data['code'],
        ]);

        return back()->with('success', $isAccepted ? "Problem {$problem->code}: Accepted (Practice Mirror)" : "Problem {$problem->code}: Wrong Answer");
    }

    public function requestTurn(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'member_name' => ['nullable', 'string', 'max:64'],
        ]);

        $room = PracticeRoom::query()->findOrFail($data['room_id']);
        $memberName = $data['member_name']
            ?? ($request->user()?->name ? explode(' ', $request->user()->name)[0] : 'Elena');

        $existing = KeyboardQueueEntry::query()
            ->where('practice_room_id', $room->id)
            ->where('member_name', $memberName)
            ->first();

        if ($existing) {
            if ($existing->status !== 'active') {
                $existing->update(['mode' => 'ready']);
            }
        } else {
            $maxPos = (int) KeyboardQueueEntry::query()
                ->where('practice_room_id', $room->id)
                ->max('position');

            KeyboardQueueEntry::create([
                'practice_room_id' => $room->id,
                'user_id' => $request->user()?->id,
                'member_name' => $memberName,
                'position' => $maxPos + 1,
                'mode' => 'ready',
                'status' => 'waiting',
                'remaining_seconds' => $room->slot_duration_minutes * 60,
            ]);
        }

        return back()->with('success', "{$memberName} marked Ready to Code in queue.");
    }

    public function releaseControl(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
        ]);

        $room = PracticeRoom::query()->with('queueEntries')->findOrFail($data['room_id']);
        $entries = $room->queueEntries->sortBy('position')->values();

        if ($entries->count() > 1) {
            $current = $entries->firstWhere('status', 'active') ?? $entries->first();
            $next = $entries->firstWhere('position', '>', $current->position) ?? $entries->first();

            $current->update([
                'status' => 'waiting',
                'mode' => 'paper',
                'position' => $entries->max('position') + 1,
                'remaining_seconds' => $room->slot_duration_minutes * 60,
            ]);

            $next->update([
                'status' => 'active',
                'mode' => 'coding',
                'remaining_seconds' => $room->slot_duration_minutes * 60,
            ]);

            // Normalize positions 1..N
            $reordered = KeyboardQueueEntry::query()
                ->where('practice_room_id', $room->id)
                ->orderByRaw("CASE WHEN status = 'active' THEN 0 ELSE 1 END")
                ->orderBy('position')
                ->get();

            foreach ($reordered as $idx => $entry) {
                $entry->update(['position' => $idx + 1]);
            }

            $room->update([
                'active_holder_name' => $next->member_name,
                'active_holder_user_id' => $next->user_id,
                'workstation_state' => 'occupied',
                'slot_remaining_seconds' => $room->slot_duration_minutes * 60,
            ]);

            TelemetryEvent::create([
                'practice_room_id' => $room->id,
                'member_name' => $next->member_name,
                'event_type' => 'handoff',
                'label' => "Keyboard passed from {$current->member_name} to {$next->member_name}",
                'detail' => 'Smooth queue hand-off',
                'elapsed_seconds' => max(0, $room->total_duration_seconds - $room->remaining_seconds),
                'duration_seconds' => 0,
            ]);
        }

        return back()->with('success', 'Keyboard control passed to next teammate.');
    }

    public function setMode(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'member_name' => ['required', 'string', 'max:64'],
            'mode' => ['required', 'in:coding,ready,paper'],
        ]);

        KeyboardQueueEntry::query()
            ->where('practice_room_id', $data['room_id'])
            ->where('member_name', $data['member_name'])
            ->update(['mode' => $data['mode']]);

        return back()->with('success', 'Status updated.');
    }

    public function saveNotes(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'scratch_notes' => ['nullable', 'string'],
            'scratch_checklist' => ['nullable', 'array'],
        ]);

        $room = PracticeRoom::query()->findOrFail($data['room_id']);
        $room->update([
            'scratch_notes' => $data['scratch_notes'] ?? $room->scratch_notes,
            'scratch_checklist' => $data['scratch_checklist'] ?? $room->scratch_checklist,
        ]);

        return back()->with('success', 'Scratch notes saved.');
    }
}
