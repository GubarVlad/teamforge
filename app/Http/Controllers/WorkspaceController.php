<?php

namespace App\Http\Controllers;

use App\Models\KeyboardQueueEntry;
use App\Models\PracticeRoom;
use App\Models\RoomProblem;
use App\Models\Submission;
use App\Models\Team;
use App\Models\TelemetryEvent;
use App\Models\User;
use App\Services\CodeRunnerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class WorkspaceController extends Controller
{
    /**
     * @return Collection<int, int>
     */
    private function userTeamIds(User $user): Collection
    {
        return Team::query()
            ->where('owner_id', $user->id)
            ->orWhereHas('members', fn ($q) => $q->where('user_id', $user->id))
            ->pluck('id');
    }

    private function authorizeRoom(User $user, int $roomId): PracticeRoom
    {
        $teamIds = $this->userTeamIds($user);
        $room = PracticeRoom::query()
            ->with(['team.members', 'problems', 'queueEntries', 'submissions'])
            ->findOrFail($roomId);

        abort_unless($teamIds->contains($room->team_id), 403);
        $room->syncLiveTimers();

        return $room;
    }

    private function resolveUserRoom(User $user, ?int $roomId = null): ?PracticeRoom
    {
        if ($roomId) {
            return $this->authorizeRoom($user, $roomId);
        }

        $teamIds = $this->userTeamIds($user);
        if ($teamIds->isEmpty()) {
            return null;
        }

        $room = PracticeRoom::query()
            ->with(['team.members', 'problems', 'queueEntries', 'submissions'])
            ->whereIn('team_id', $teamIds)
            ->orderByRaw("CASE WHEN status = 'active' THEN 0 ELSE 1 END")
            ->latest('id')
            ->first();

        $room?->syncLiveTimers();

        return $room;
    }

    public function show(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $teamIds = $this->userTeamIds($user);
        $room = $this->resolveUserRoom($user, $request->integer('room') ?: null);

        $availableRooms = $teamIds->isEmpty()
            ? collect()
            : PracticeRoom::query()
                ->whereIn('team_id', $teamIds)
                ->latest('id')
                ->get(['id', 'name', 'status', 'invite_code']);

        $viewerName = $request->query('as') ?: explode(' ', $user->name)[0];

        return Inertia::render('workspace', [
            'room' => $room,
            'hasTeams' => $teamIds->isNotEmpty(),
            'availableRooms' => $availableRooms,
            'viewerName' => $viewerName,
            'initialView' => $request->query('view', 'coding'),
        ]);
    }

    public function state(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $room = $this->resolveUserRoom($user, $request->integer('room') ?: null);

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

        $room = $this->authorizeRoom($request->user(), (int) $data['room_id']);
        $room->update([
            'current_code' => $data['code'],
            'code_language' => $data['language'] ?? $room->code_language,
        ]);

        return back()->with('success', 'Code synced to workspace.');
    }

    public function runSamples(Request $request, CodeRunnerService $runner): JsonResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'problem_id' => ['required', 'exists:room_problems,id'],
            'code' => ['required', 'string'],
            'language' => ['nullable', 'string', 'max:32'],
        ]);

        $room = $this->authorizeRoom($request->user(), (int) $data['room_id']);
        $problem = RoomProblem::query()
            ->where('practice_room_id', $room->id)
            ->findOrFail($data['problem_id']);

        $result = $runner->run(
            code: $data['code'],
            language: $data['language'] ?? $room->code_language,
            sampleInput: (string) ($problem->sample_input ?? ''),
            expectedOutput: (string) ($problem->sample_output ?? ''),
        );

        return response()->json($result);
    }

    public function submit(Request $request, CodeRunnerService $runner): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'problem_id' => ['required', 'exists:room_problems,id'],
            'code' => ['required', 'string'],
            'language' => ['nullable', 'string', 'max:32'],
            'member_name' => ['nullable', 'string', 'max:64'],
        ]);

        $room = $this->authorizeRoom($request->user(), (int) $data['room_id']);
        $problem = RoomProblem::query()
            ->where('practice_room_id', $room->id)
            ->findOrFail($data['problem_id']);
        $memberName = $data['member_name'] ?? $room->active_holder_name;
        $language = $data['language'] ?? $room->code_language;

        $result = $runner->run(
            code: $data['code'],
            language: $language,
            sampleInput: (string) ($problem->sample_input ?? ''),
            expectedOutput: (string) ($problem->sample_output ?? ''),
        );

        $isAccepted = $result['verdict'] === 'AC';
        $verdict = $result['verdict'];

        Submission::create([
            'practice_room_id' => $room->id,
            'room_problem_id' => $problem->id,
            'user_id' => $request->user()->id,
            'member_name' => $memberName,
            'language' => $language,
            'code' => $data['code'],
            'verdict' => $verdict,
            'runtime_ms' => $result['runtime_ms'],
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
            'label' => $isAccepted
                ? "Problem {$problem->code} accepted in mirror"
                : "{$verdict} on Problem {$problem->code}",
            'detail' => "{$result['runtime_ms']} ms · {$result['memory_mb']}",
            'elapsed_seconds' => max(0, $room->total_duration_seconds - $room->remaining_seconds),
            'duration_seconds' => 60,
        ]);

        $room->update([
            'current_code' => $data['code'],
            'code_language' => $language,
        ]);

        return back()->with('success', "Problem {$problem->code}: {$result['message']} ({$result['runtime_ms']} ms)");
    }

    public function requestTurn(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'member_name' => ['nullable', 'string', 'max:64'],
        ]);

        $room = $this->authorizeRoom($request->user(), (int) $data['room_id']);
        $memberName = $data['member_name'] ?? explode(' ', $request->user()->name)[0];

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
                'user_id' => $request->user()->id,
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

        $room = $this->authorizeRoom($request->user(), (int) $data['room_id']);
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
                'slot_started_at' => now(),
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

        $room = $this->authorizeRoom($request->user(), (int) $data['room_id']);

        KeyboardQueueEntry::query()
            ->where('practice_room_id', $room->id)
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

        $room = $this->authorizeRoom($request->user(), (int) $data['room_id']);
        $room->update([
            'scratch_notes' => $data['scratch_notes'] ?? $room->scratch_notes,
            'scratch_checklist' => $data['scratch_checklist'] ?? $room->scratch_checklist,
        ]);

        return back()->with('success', 'Scratch notes saved.');
    }

    public function updateSample(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'problem_id' => ['required', 'exists:room_problems,id'],
            'sample_input' => ['required', 'string'],
            'sample_output' => ['required', 'string'],
        ]);

        $room = $this->authorizeRoom($request->user(), (int) $data['room_id']);
        $problem = RoomProblem::query()
            ->where('practice_room_id', $room->id)
            ->findOrFail($data['problem_id']);

        $problem->update([
            'sample_input' => $data['sample_input'],
            'sample_output' => $data['sample_output'],
        ]);

        return back()->with('success', "Sample test updated for Problem {$problem->code}.");
    }

    public function finish(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'room_id' => ['required', 'exists:practice_rooms,id'],
            'reason' => ['nullable', 'in:early,timeout'],
        ]);

        $room = $this->authorizeRoom($request->user(), (int) $data['room_id']);
        if ($room->status !== 'completed') {
            $isTimeout = ($data['reason'] ?? 'early') === 'timeout';

            $room->update([
                'status' => 'completed',
                'ended_at' => now(),
                'remaining_seconds' => $isTimeout ? 0 : $room->remaining_seconds,
                'workstation_state' => 'free',
            ]);

            TelemetryEvent::create([
                'practice_room_id' => $room->id,
                'member_name' => explode(' ', $request->user()->name)[0],
                'event_type' => 'finish',
                'label' => $isTimeout ? 'Round timer expired' : 'Round ended early by team',
                'detail' => 'Final results generated',
                'elapsed_seconds' => max(0, $room->total_duration_seconds - $room->remaining_seconds),
                'duration_seconds' => 0,
            ]);
        }

        return redirect()->route('workspace.show', ['room' => $room->id])
            ->with('success', 'Раунд завершён. Итоговые результаты сформированы.');
    }
}
