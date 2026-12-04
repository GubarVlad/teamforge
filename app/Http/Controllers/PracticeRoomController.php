<?php

namespace App\Http\Controllers;

use App\Models\KeyboardQueueEntry;
use App\Models\PracticeRoom;
use App\Models\RoomProblem;
use App\Models\Team;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PracticeRoomController extends Controller
{
    public function create(Request $request): Response
    {
        $team = Team::query()->with('members')->first();

        return Inertia::render('rooms/create', [
            'team' => $team,
            'preset' => [
                'name' => $request->query('name', 'NORTH · Shortest paths lab'),
                'mode' => $request->query('mode', 'Targeted Topic Drill'),
                'duration' => $request->query('duration', '03:00:00'),
                'problems' => $request->query('problems', '20C, 449B'),
                'tags' => $request->query('tags') ? explode(',', (string) $request->query('tags')) : ['Graphs', 'Shortest paths'],
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'mode' => ['required', 'string', 'max:64'],
            'duration_seconds' => ['required', 'integer', 'min:900', 'max:36000'],
            'problem_source' => ['required', 'string', 'max:64'],
            'difficulty_range' => ['required', 'string', 'max:64'],
            'selected_tags' => ['nullable', 'array'],
            'problem_ids' => ['nullable', 'string', 'max:255'],
            'slot_duration_minutes' => ['required', 'integer', 'min:5', 'max:60'],
            'queue_strategy' => ['required', 'string', 'max:64'],
            'grace_period_seconds' => ['required', 'integer', 'min:0', 'max:300'],
            'invite_code' => ['nullable', 'string', 'max:32'],
        ]);

        $team = Team::query()->with('members')->firstOrFail();
        $holderName = $request->user()?->name ? explode(' ', $request->user()->name)[0] : 'Alex';

        // Mark previous active rooms as completed or keep latest active
        PracticeRoom::query()->where('team_id', $team->id)->where('status', 'active')->update(['status' => 'completed']);

        $room = PracticeRoom::create([
            'team_id' => $team->id,
            'name' => $data['name'],
            'mode' => $data['mode'],
            'status' => 'active',
            'invite_code' => $data['invite_code'] ?: ('TF-'.random_int(100, 999).'-ICPC'),
            'total_duration_seconds' => $data['duration_seconds'],
            'remaining_seconds' => $data['duration_seconds'],
            'slot_duration_minutes' => $data['slot_duration_minutes'],
            'grace_period_seconds' => $data['grace_period_seconds'],
            'queue_strategy' => $data['queue_strategy'],
            'problem_source' => $data['problem_source'],
            'difficulty_range' => $data['difficulty_range'],
            'selected_tags' => $data['selected_tags'] ?? ['Graphs', 'Shortest paths'],
            'active_holder_user_id' => $request->user()?->id,
            'active_holder_name' => $holderName,
            'workstation_state' => 'occupied',
            'slot_remaining_seconds' => $data['slot_duration_minutes'] * 60,
            'code_language' => 'C++20',
            'current_code' => "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    return 0;\n}\n",
            'scratch_notes' => "1. Read constraints carefully.\n2. Verify edge cases before requesting keyboard.",
            'scratch_checklist' => [
                ['id' => 1, 'text' => 'Verify time complexity', 'done' => false],
                ['id' => 2, 'text' => 'Check 64-bit integer overflow', 'done' => false],
            ],
            'started_at' => now(),
        ]);

        $rawIds = array_filter(array_map('trim', explode(',', $data['problem_ids'] ?? '20C, 449B')));
        $letters = range('A', 'L');
        $catalog = [
            '20C' => ['Dijkstra?', 1900],
            '449B' => ['Jzzhu and Cities', 2000],
            '339D' => ['Xenia and Bit Operations', 1700],
            '706D' => ['Vasiliy\'s Multiset', 1800],
            '455A' => ['Boredom', 1500],
            '474D' => ['Flowers', 1700],
            '189A' => ['Cut Ribbon', 1300],
        ];

        $idsToCreate = ! empty($rawIds) ? array_values($rawIds) : ['20C', '449B'];
        foreach ($idsToCreate as $idx => $cfId) {
            if ($idx >= count($letters)) {
                break;
            }
            $cleanId = strtoupper(str_replace('CF ', '', $cfId));
            [$title, $rating] = $catalog[$cleanId] ?? ["Problem {$cleanId}", 1800];

            RoomProblem::create([
                'practice_room_id' => $room->id,
                'code' => $letters[$idx],
                'external_id' => 'CF '.$cleanId,
                'title' => $title,
                'rating' => $rating,
                'time_limit' => '2 sec',
                'memory_limit' => '256 MB',
                'statement' => "Practice Mirror statement for CF {$cleanId} ({$title}). Official handles and ratings remain untouched.",
                'input_spec' => 'First line contains n and m. Following lines describe the test case.',
                'output_spec' => 'Output the required answer.',
                'constraints' => '1 <= n <= 2 * 10^5',
                'sample_input' => "5 6\n1 2 2\n2 5 5\n2 3 4\n1 4 1\n4 3 3\n3 5 1",
                'sample_output' => '1 4 3 5',
                'status' => 'unattempted',
            ]);
        }

        $members = $team->members;
        if ($members->isEmpty()) {
            KeyboardQueueEntry::create([
                'practice_room_id' => $room->id,
                'user_id' => $request->user()?->id,
                'member_name' => $holderName,
                'position' => 1,
                'mode' => 'coding',
                'status' => 'active',
                'remaining_seconds' => $data['slot_duration_minutes'] * 60,
            ]);
        } else {
            foreach ($members as $idx => $member) {
                $firstName = explode(' ', $member->name)[0];
                KeyboardQueueEntry::create([
                    'practice_room_id' => $room->id,
                    'user_id' => $member->user_id,
                    'member_name' => $firstName,
                    'position' => $idx + 1,
                    'mode' => $idx === 0 ? 'coding' : ($idx === 1 ? 'ready' : 'paper'),
                    'status' => $idx === 0 ? 'active' : 'waiting',
                    'remaining_seconds' => $data['slot_duration_minutes'] * 60,
                ]);
            }
        }

        $team->increment('monthly_contests_used');

        return redirect()->route('workspace.show', ['room' => $room->id])
            ->with('success', "Practice room \"{$room->name}\" launched!");
    }
}
