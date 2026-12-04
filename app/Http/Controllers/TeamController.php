<?php

namespace App\Http\Controllers;

use App\Models\Team;
use App\Models\TeamMember;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    public function index(Request $request): Response
    {
        $teams = Team::query()->with('members')->get();
        $activeTeam = $teams->first();

        return Inertia::render('team/index', [
            'team' => $activeTeam,
            'teams' => $teams,
        ]);
    }

    public function create(): Response
    {
        $teams = Team::query()->with('members')->get();

        return Inertia::render('team/create', [
            'existingTeam' => $teams->first(),
            'teams' => $teams,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'tag' => ['required', 'string', 'max:16'],
            'target_format' => ['required', 'string', 'max:64'],
            'contest_source' => ['required', 'string', 'max:64'],
            'alternative_adapter' => ['required', 'string', 'max:64'],
            'queue_strategy' => ['required', 'string', 'max:64'],
            'slot_duration_minutes' => ['required', 'integer', 'min:5', 'max:60'],
            'grace_period_seconds' => ['required', 'integer', 'min:0', 'max:300'],
            'timeout_behavior' => ['required', 'string', 'max:120'],
            'members' => ['nullable', 'array'],
            'members.*.name' => ['required_with:members', 'string', 'max:120'],
            'members.*.handle' => ['required_with:members', 'string', 'max:64'],
            'members.*.role' => ['required_with:members', 'string', 'max:32'],
        ]);

        $team = Team::create([
            'owner_id' => $request->user()?->id,
            'name' => $data['name'],
            'tag' => strtoupper($data['tag']),
            'type' => 'Team',
            'tier' => 'Pro',
            'status' => 'Active',
            'target_format' => $data['target_format'],
            'contest_source' => $data['contest_source'],
            'alternative_adapter' => $data['alternative_adapter'],
            'queue_strategy' => $data['queue_strategy'],
            'slot_duration_minutes' => $data['slot_duration_minutes'],
            'grace_period_seconds' => $data['grace_period_seconds'],
            'timeout_behavior' => $data['timeout_behavior'],
            'invite_code' => 'TF-'.strtoupper(Str::random(5)),
            'practice_rating' => 1500,
            'solve_rate' => 0,
            'avg_penalty_minutes' => 0,
            'workstation_balance' => 100,
        ]);

        if (! empty($data['members'])) {
            foreach ($data['members'] as $idx => $member) {
                TeamMember::create([
                    'team_id' => $team->id,
                    'user_id' => $idx === 0 ? $request->user()?->id : null,
                    'name' => $member['name'],
                    'handle' => $member['handle'],
                    'role' => $member['role'],
                    'status' => $idx === 0 ? 'Joined' : 'Invite sent',
                ]);
            }
        }

        return redirect()->route('rooms.create')->with('success', "Team {$team->name} created!");
    }
}
