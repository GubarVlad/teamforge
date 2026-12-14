<?php

namespace App\Http\Controllers;

use App\Models\PracticeRoom;
use App\Models\Team;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller
{
    public function index(Request $request): Response
    {
        $rooms = PracticeRoom::query()
            ->whereIn('team_id', $this->accessibleTeams($request->user())->select('id'))
            ->with(['team:id,tag', 'telemetryEvents'])
            ->latest('id');

        $room = (clone $rooms)->where('status', 'completed')->first()
            ?? $rooms->first();

        return Inertia::render('analytics/index', [
            'room' => $room?->only(['id', 'name', 'team_id', 'team']),
            'events' => $room?->telemetryEvents ?? [],
        ]);
    }

    public function advisor(Request $request): Response
    {
        $teams = $this->accessibleTeams($request->user())->select(['id', 'name', 'tag']);
        $team = $request->has('team')
            ? $teams->findOrFail($request->integer('team'))
            : $teams->oldest('id')->first();

        return Inertia::render('analytics/advisor', [
            'team' => $team,
        ]);
    }

    /**
     * @return Builder<Team>
     */
    private function accessibleTeams(User $user): Builder
    {
        return Team::query()->where(function (Builder $query) use ($user): void {
            $query->where('owner_id', $user->id)
                ->orWhereHas('members', fn (Builder $members) => $members->where('user_id', $user->id));
        });
    }
}
