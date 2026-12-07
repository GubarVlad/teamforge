<?php

namespace App\Http\Controllers;

use App\Models\KeyboardQueueEntry;
use App\Models\PracticeRoom;
use App\Models\RoomProblem;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\User;
use App\Services\ContestAdapters\CodeforcesAdapter;
use App\Services\ContestAdapters\ProblemStatementCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PracticeRoomController extends Controller
{
    public function searchProblems(Request $request, CodeforcesAdapter $adapter): JsonResponse
    {
        $tags = array_filter(explode(',', (string) $request->query('tags', '')));
        $range = (string) $request->query('difficulty', '1800–2000');
        [$min, $max] = array_pad(array_map('intval', preg_split('/[–\-]/', $range) ?: [1400, 2000]), 2, 2000);
        $ids = array_filter(array_map('trim', explode(',', (string) $request->query('ids', ''))));

        $problems = $adapter->fetchProblems(
            tags: $tags,
            minRating: $min ?: 800,
            maxRating: $max ?: 3500,
            explicitIds: $ids,
            limit: (int) $request->query('limit', 12),
        );

        return response()->json([
            'problems' => $problems,
            'source' => $adapter->getLastSource(),
        ]);
    }
    public function create(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $userTeams = Team::query()
            ->with('members')
            ->where('owner_id', $user->id)
            ->orWhereHas('members', fn ($q) => $q->where('user_id', $user->id))
            ->orderBy('id')
            ->get();

        $requestedTeamId = $request->integer('team');
        $team = $requestedTeamId
            ? ($userTeams->firstWhere('id', $requestedTeamId) ?? $userTeams->first())
            : $userTeams->first();

        return Inertia::render('rooms/create', [
            'team' => $team,
            'userTeams' => $userTeams,
            'preset' => [
                'name' => $request->query('name', $team ? "{$team->tag} · Shortest paths lab" : 'Shortest paths lab'),
                'mode' => $request->query('mode', 'Targeted Topic Drill'),
                'duration' => $request->query('duration', '03:00:00'),
                'problems' => $request->query('problems', '20C, 449B'),
                'tags' => $request->query('tags') ? explode(',', (string) $request->query('tags')) : ['Graphs', 'Shortest paths'],
            ],
        ]);
    }

    public function store(Request $request, CodeforcesAdapter $adapter): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $data = $request->validate([
            'team_id' => ['required', 'exists:teams,id'],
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

        $team = Team::query()->with('members')->findOrFail($data['team_id']);
        $isMember = $team->owner_id === $user->id
            || $team->members()->where('user_id', $user->id)->exists();
        abort_unless($isMember, 403);

        $holderName = explode(' ', $user->name)[0];

        PracticeRoom::query()
            ->where('team_id', $team->id)
            ->where('status', 'active')
            ->update(['status' => 'completed']);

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
            'active_holder_user_id' => $user->id,
            'active_holder_name' => $holderName,
            'workstation_state' => 'occupied',
            'slot_remaining_seconds' => $data['slot_duration_minutes'] * 60,
            'code_language' => $user->default_language ?: 'C++20',
            'current_code' => "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    return 0;\n}\n",
            'scratch_notes' => "1. Read constraints carefully.\n2. Verify edge cases before requesting keyboard.",
            'scratch_checklist' => [
                ['id' => 1, 'text' => 'Verify time complexity', 'done' => false],
                ['id' => 2, 'text' => 'Check 64-bit integer overflow', 'done' => false],
            ],
            'started_at' => now(),
            'slot_started_at' => now(),
        ]);

        $rawIds = array_filter(array_map('trim', explode(',', $data['problem_ids'] ?? '')));
        $letters = range('A', 'L');
        [$minRating, $maxRating] = array_pad(
            array_map('intval', preg_split('/[–\-]/', $data['difficulty_range']) ?: [1400, 2000]),
            2,
            2000,
        );

        $fetchedProblems = $adapter->fetchProblems(
            tags: $data['selected_tags'] ?? [],
            minRating: $minRating ?: 800,
            maxRating: $maxRating ?: 3500,
            explicitIds: $rawIds,
            limit: ! empty($rawIds) ? count($rawIds) : 4,
        );

        foreach ($fetchedProblems as $idx => $prob) {
            if ($idx >= count($letters)) {
                break;
            }
            $tagsLabel = ! empty($prob['tags']) ? implode(', ', array_slice($prob['tags'], 0, 3)) : 'Algorithms';
            $catalogEntry = ProblemStatementCatalog::find($prob['external_id']);

            RoomProblem::create([
                'practice_room_id' => $room->id,
                'code' => $letters[$idx],
                'external_id' => $prob['external_id'],
                'title' => $prob['title'],
                'rating' => $prob['rating'],
                'time_limit' => $catalogEntry['time_limit'] ?? '2 sec',
                'memory_limit' => $catalogEntry['memory_limit'] ?? '256 MB',
                'statement' => $catalogEntry['statement']
                    ?? "Solve \"{$prob['title']}\" ({$prob['external_id']}, rating {$prob['rating']}). Tags: {$tagsLabel}. Open the original problem on Codeforces via the link above to read the full statement and copy sample tests: {$prob['url']}",
                'input_spec' => $catalogEntry['input_spec']
                    ?? "See the full input format on Codeforces ({$prob['url']}).",
                'output_spec' => $catalogEntry['output_spec']
                    ?? "See the full output format on Codeforces ({$prob['url']}).",
                'constraints' => $catalogEntry['constraints']
                    ?? "Rating: {$prob['rating']} · Tags: {$tagsLabel}",
                'sample_input' => $catalogEntry['sample_input'] ?? "1\n",
                'sample_output' => $catalogEntry['sample_output'] ?? "1",
                'status' => 'unattempted',
            ]);
        }

        // Only add the host who launched the room; teammates join the queue when they enter the room
        KeyboardQueueEntry::create([
            'practice_room_id' => $room->id,
            'user_id' => $user->id,
            'member_name' => $holderName,
            'position' => 1,
            'mode' => 'coding',
            'status' => 'active',
            'remaining_seconds' => $data['slot_duration_minutes'] * 60,
        ]);

        $team->increment('monthly_contests_used');

        return redirect()->route('workspace.show', ['room' => $room->id])
            ->with('success', "Комната \"{$room->name}\" запущена!");
    }

    public function joinByCode(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $data = $request->validate([
            'invite_code' => ['required', 'string', 'max:64'],
        ]);

        $code = strtoupper(trim($data['invite_code']));
        $room = PracticeRoom::query()
            ->with('team')
            ->whereRaw('UPPER(invite_code) = ?', [$code])
            ->first();

        if (! $room) {
            return back()->withErrors(['invite_code' => 'Комната с таким кодом не найдена.']);
        }

        $team = $room->team;
        $inTeam = $team->owner_id === $user->id
            || $team->members()->where('user_id', $user->id)->exists();

        if (! $inTeam) {
            TeamMember::create([
                'team_id' => $team->id,
                'user_id' => $user->id,
                'name' => $user->name,
                'handle' => $user->codeforces_handle ?: strtolower(str_replace(' ', '_', $user->name)),
                'role' => 'Competitor',
                'status' => 'Joined',
            ]);
        }

        $firstName = explode(' ', $user->name)[0];
        $inQueue = KeyboardQueueEntry::query()
            ->where('practice_room_id', $room->id)
            ->where(function ($q) use ($user, $firstName) {
                $q->where('user_id', $user->id)->orWhere('member_name', $firstName);
            })
            ->exists();

        if (! $inQueue) {
            $maxPos = (int) KeyboardQueueEntry::query()
                ->where('practice_room_id', $room->id)
                ->max('position');

            KeyboardQueueEntry::create([
                'practice_room_id' => $room->id,
                'user_id' => $user->id,
                'member_name' => $firstName,
                'position' => $maxPos + 1,
                'mode' => 'paper',
                'status' => 'waiting',
                'remaining_seconds' => $room->slot_duration_minutes * 60,
            ]);
        }

        return redirect()->route('workspace.show', ['room' => $room->id])
            ->with('success', "Вы вошли в комнату \"{$room->name}\"!");
    }
}
