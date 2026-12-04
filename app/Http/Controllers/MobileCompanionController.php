<?php

namespace App\Http\Controllers;

use App\Models\PracticeRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MobileCompanionController extends Controller
{
    public function show(Request $request): Response
    {
        $room = PracticeRoom::query()
            ->with(['team', 'problems', 'queueEntries'])
            ->where('status', 'active')
            ->latest()
            ->firstOrFail();

        $viewerName = $request->query('as') ?: ($request->user()?->name ? explode(' ', $request->user()->name)[0] : 'Elena');

        return Inertia::render('mobile', [
            'room' => $room,
            'viewerName' => $viewerName,
        ]);
    }
}
