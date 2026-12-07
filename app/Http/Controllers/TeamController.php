<?php

namespace App\Http\Controllers;

use App\Models\Team;
use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    /**
     * @return Collection<int, Team>
     */
    private function getUserTeams(User $user): Collection
    {
        return Team::query()
            ->with('members')
            ->where(function ($q) use ($user) {
                $q->where('owner_id', $user->id)
                    ->orWhereHas('members', fn ($mq) => $mq->where('user_id', $user->id));
            })
            ->orderBy('id')
            ->get();
    }

    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $teams = $this->getUserTeams($user);

        $requestedTeamId = $request->integer('team');
        $activeTeam = $requestedTeamId
            ? ($teams->firstWhere('id', $requestedTeamId) ?? $teams->first())
            : $teams->first();

        return Inertia::render('team/index', [
            'team' => $activeTeam,
            'teams' => $teams,
        ]);
    }

    public function create(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();
        $teams = $this->getUserTeams($user);

        return Inertia::render('team/create', [
            'currentUser' => [
                'id' => $user->id,
                'name' => $user->name,
                'handle' => $user->codeforces_handle ?: strtolower(str_replace(' ', '_', $user->name)),
            ],
            'teams' => $teams,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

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
            'owner_id' => $user->id,
            'name' => $data['name'],
            'tag' => strtoupper($data['tag']),
            'type' => 'Team',
            'tier' => 'Cloud Free',
            'status' => 'Active',
            'target_format' => $data['target_format'],
            'contest_source' => $data['contest_source'],
            'alternative_adapter' => $data['alternative_adapter'],
            'queue_strategy' => $data['queue_strategy'],
            'slot_duration_minutes' => $data['slot_duration_minutes'],
            'grace_period_seconds' => $data['grace_period_seconds'],
            'timeout_behavior' => $data['timeout_behavior'],
            'invite_code' => 'TF-'.strtoupper(Str::random(6)),
            'practice_rating' => 1500,
            'solve_rate' => 0,
            'avg_penalty_minutes' => 0,
            'workstation_balance' => 100,
        ]);

        $membersInput = $data['members'] ?? [];
        if (empty($membersInput)) {
            $membersInput[] = [
                'name' => $user->name,
                'handle' => $user->codeforces_handle ?: strtolower(str_replace(' ', '_', $user->name)),
                'role' => 'Team lead',
            ];
        }

        foreach ($membersInput as $idx => $member) {
            $matchedUser = $idx === 0
                ? $user
                : User::query()->where('codeforces_handle', $member['handle'])->first();

            TeamMember::create([
                'team_id' => $team->id,
                'user_id' => $matchedUser?->id,
                'name' => $member['name'],
                'handle' => $member['handle'],
                'role' => $member['role'],
                'status' => $idx === 0 ? 'Joined' : ($matchedUser ? 'Joined' : 'Invite sent'),
                'solved_count' => 0,
                'avg_slot' => '00:00',
                'overdue_count' => 0,
                'dp_acc' => 0,
                'graphs_acc' => 0,
                'ds_acc' => 0,
                'math_acc' => 0,
            ]);
        }

        return redirect()->route('team.index', ['team' => $team->id])
            ->with('success', "Команда {$team->name} ({$team->tag}) создана!");
    }

    public function inviteMember(Request $request, Team $team): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $isAuthorized = $team->owner_id === $user->id
            || $team->members()->where('user_id', $user->id)->exists();

        abort_unless($isAuthorized, 403);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'handle' => ['required', 'string', 'max:64'],
            'role' => ['required', 'in:Team lead,Competitor'],
        ]);

        $matchedUser = User::query()
            ->where('codeforces_handle', $data['handle'])
            ->orWhere('email', $data['handle'])
            ->first();

        $alreadyInTeam = $team->members()
            ->where(function ($q) use ($data, $matchedUser) {
                $q->where('handle', $data['handle']);
                if ($matchedUser) {
                    $q->orWhere('user_id', $matchedUser->id);
                }
            })
            ->exists();

        if ($alreadyInTeam) {
            return back()->withErrors(['handle' => 'Этот участник уже есть в команде.']);
        }

        TeamMember::create([
            'team_id' => $team->id,
            'user_id' => $matchedUser?->id,
            'name' => $matchedUser ? $matchedUser->name : $data['name'],
            'handle' => $matchedUser?->codeforces_handle ?: $data['handle'],
            'role' => $data['role'],
            'status' => $matchedUser ? 'Joined' : 'Invite sent',
            'solved_count' => 0,
            'avg_slot' => '00:00',
            'overdue_count' => 0,
            'dp_acc' => 0,
            'graphs_acc' => 0,
            'ds_acc' => 0,
            'math_acc' => 0,
        ]);

        return back()->with('success', "Участник {$data['name']} добавлен в команду.");
    }

    public function removeMember(Request $request, Team $team, TeamMember $member): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        abort_unless($team->owner_id === $user->id, 403);
        abort_unless($member->team_id === $team->id, 404);

        if ($member->user_id === $team->owner_id) {
            return back()->withErrors(['member' => 'Нельзя удалить владельца команды.']);
        }

        $member->delete();

        return back()->with('success', 'Участник удалён из состава.');
    }

    public function joinByCode(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'invite_code' => ['required', 'string', 'max:64'],
        ]);

        return $this->processJoin($request->user(), trim($data['invite_code']));
    }

    public function joinViaLink(Request $request, string $code): RedirectResponse
    {
        return $this->processJoin($request->user(), trim($code));
    }

    private function processJoin(User $user, string $rawCode): RedirectResponse
    {
        $normalized = strtoupper($rawCode);
        // Support full URL paste like https://.../join/TF-NORTH-2026
        if (str_contains($normalized, '/JOIN/')) {
            $parts = explode('/JOIN/', $normalized);
            $normalized = end($parts);
        }

        $team = Team::query()
            ->whereRaw('UPPER(invite_code) = ?', [$normalized])
            ->orWhereRaw('UPPER(tag) = ?', [$normalized])
            ->first();

        if (! $team) {
            return redirect()->route('team.index')
                ->withErrors(['invite_code' => 'Команда с таким инвайт-кодом не найдена.']);
        }

        $existing = $team->members()->where('user_id', $user->id)->first();
        if (! $existing) {
            TeamMember::create([
                'team_id' => $team->id,
                'user_id' => $user->id,
                'name' => $user->name,
                'handle' => $user->codeforces_handle ?: strtolower(str_replace(' ', '_', $user->name)),
                'role' => 'Competitor',
                'status' => 'Joined',
                'solved_count' => 0,
                'avg_slot' => '00:00',
                'overdue_count' => 0,
                'dp_acc' => 0,
                'graphs_acc' => 0,
                'ds_acc' => 0,
                'math_acc' => 0,
            ]);
        } elseif ($existing->status !== 'Joined') {
            $existing->update(['status' => 'Joined']);
        }

        return redirect()->route('team.index', ['team' => $team->id])
            ->with('success', "Вы присоединились к команде {$team->name} ({$team->tag})!");
    }
}
