<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfilePreferencesController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('profile', [
            'profileUser' => $user,
            'stats' => [
                'practice_rounds' => 24,
                'problems_solved' => 86,
                'avg_time_to_ac' => '18:42',
                'keyboard_share' => '34%',
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();
        if (! $user) {
            return redirect()->route('login');
        }

        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'title' => ['nullable', 'string', 'max:255'],
            'codeforces_handle' => ['nullable', 'string', 'max:64'],
            'atcoder_handle' => ['nullable', 'string', 'max:64'],
            'default_language' => ['required', 'string', 'max:64'],
            'other_runtimes' => ['required', 'string', 'max:128'],
            'editor_theme' => ['required', 'string', 'max:64'],
            'editor_font' => ['required', 'string', 'max:64'],
            'handoff_sound' => ['boolean'],
            'slot_ending_alert' => ['boolean'],
            'practice_summary' => ['boolean'],
            'default_workspace' => ['required', 'string', 'max:128'],
            'hosting_preference' => ['required', 'string', 'max:128'],
            'default_queue_strategy' => ['required', 'string', 'max:128'],
        ]);

        $user->update($data);

        return back()->with('success', 'Preferences saved.');
    }

    public function setLocale(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'locale' => ['required', 'in:en,ru'],
        ]);

        $request->session()->put('locale', $data['locale']);

        if ($user = $request->user()) {
            $user->update(['locale' => $data['locale']]);
        }

        return back();
    }
}
