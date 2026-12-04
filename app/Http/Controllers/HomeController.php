<?php

namespace App\Http\Controllers;

use App\Models\PracticeRoom;
use App\Models\Team;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $room = PracticeRoom::query()
            ->with(['team', 'problems', 'queueEntries'])
            ->where('status', 'active')
            ->latest()
            ->first();

        $team = $room?->team ?? Team::query()->first();

        return Inertia::render('welcome', [
            'previewRoom' => $room,
            'previewTeam' => $team,
        ]);
    }
}
