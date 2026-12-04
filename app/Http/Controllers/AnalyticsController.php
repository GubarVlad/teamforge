<?php

namespace App\Http\Controllers;

use App\Models\PracticeRoom;
use App\Models\Team;
use Inertia\Inertia;
use Inertia\Response;

class AnalyticsController extends Controller
{
    public function index(): Response
    {
        $room = PracticeRoom::query()
            ->with(['team', 'telemetryEvents'])
            ->where('status', 'completed')
            ->latest('id')
            ->first()
            ?? PracticeRoom::query()->with(['team', 'telemetryEvents'])->latest('id')->first();

        return Inertia::render('analytics/index', [
            'room' => $room,
            'events' => $room?->telemetryEvents ?? [],
        ]);
    }

    public function advisor(): Response
    {
        $team = Team::query()->with('members')->first();

        return Inertia::render('analytics/advisor', [
            'team' => $team,
        ]);
    }
}
