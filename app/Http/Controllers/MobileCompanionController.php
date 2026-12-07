<?php

namespace App\Http\Controllers;

use App\Models\PracticeRoom;
use App\Models\Team;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MobileCompanionController extends Controller
{
    public function show(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $teamIds = Team::query()
            ->where('owner_id', $user->id)
            ->orWhereHas('members', fn ($q) => $q->where('user_id', $user->id))
            ->pluck('id');

        $roomId = $request->integer('room');
        $room = null;

        if ($teamIds->isNotEmpty()) {
            $query = PracticeRoom::query()
                ->with(['team', 'problems', 'queueEntries'])
                ->whereIn('team_id', $teamIds);

            $room = $roomId
                ? (clone $query)->find($roomId)
                : $query->orderByRaw("CASE WHEN status = 'active' THEN 0 ELSE 1 END")
                    ->latest('id')
                    ->first();

            $room?->syncLiveTimers();
        }

        $viewerName = $request->query('as') ?: explode(' ', $user->name)[0];

        return Inertia::render('mobile', [
            'room' => $room,
            'hasTeams' => $teamIds->isNotEmpty(),
            'viewerName' => $viewerName,
        ]);
    }
}
