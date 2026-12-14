<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MobileCompanionController;
use App\Http\Controllers\PracticeRoomController;
use App\Http\Controllers\ProfilePreferencesController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\WorkspaceController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');
Route::post('/locale', [ProfilePreferencesController::class, 'setLocale'])->name('locale.set');

Route::middleware(['auth'])->group(function () {
    Route::redirect('/dashboard', '/workspace')->name('dashboard');

    Route::get('/workspace', [WorkspaceController::class, 'show'])->name('workspace.show');
    Route::get('/workspace/state', [WorkspaceController::class, 'state'])->name('workspace.state');
    Route::post('/workspace/code', [WorkspaceController::class, 'saveCode'])->name('workspace.code');
    Route::post('/workspace/run-samples', [WorkspaceController::class, 'runSamples'])->name('workspace.run-samples');
    Route::post('/workspace/submit', [WorkspaceController::class, 'submit'])->name('workspace.submit');
    Route::post('/workspace/queue/request', [WorkspaceController::class, 'requestTurn'])->name('workspace.queue.request');
    Route::post('/workspace/queue/release', [WorkspaceController::class, 'releaseControl'])->name('workspace.queue.release');
    Route::post('/workspace/queue/mode', [WorkspaceController::class, 'setMode'])->name('workspace.queue.mode');
    Route::post('/workspace/notes', [WorkspaceController::class, 'saveNotes'])->name('workspace.notes');
    Route::post('/workspace/problem-sample', [WorkspaceController::class, 'updateSample'])->name('workspace.problem-sample');
    Route::post('/workspace/finish', [WorkspaceController::class, 'finish'])->name('workspace.finish');

    Route::get('/mobile', [MobileCompanionController::class, 'show'])->name('mobile.show');

    Route::get('/team', [TeamController::class, 'index'])->name('team.index');
    Route::get('/team/create', [TeamController::class, 'create'])->name('team.create');
    Route::post('/team', [TeamController::class, 'store'])->name('team.store');
    Route::post('/team/join', [TeamController::class, 'joinByCode'])->name('team.join');
    Route::get('/join/{code}', [TeamController::class, 'joinViaLink'])->name('team.join.link');
    Route::post('/team/{team}/members', [TeamController::class, 'inviteMember'])->name('team.members.store');
    Route::delete('/team/{team}/members/{member}', [TeamController::class, 'removeMember'])->name('team.members.destroy');

    Route::get('/rooms/create', [PracticeRoomController::class, 'create'])->name('rooms.create');
    Route::post('/rooms', [PracticeRoomController::class, 'store'])->name('rooms.store');
    Route::post('/rooms/join', [PracticeRoomController::class, 'joinByCode'])->name('rooms.join');
    Route::get('/api/adapters/codeforces/search', [PracticeRoomController::class, 'searchProblems'])->name('adapters.codeforces.search');

    Route::get('/analytics', [AnalyticsController::class, 'index'])->name('analytics.index');
    Route::get('/analytics/advisor', [AnalyticsController::class, 'advisor'])->name('analytics.advisor');

    Route::get('/profile', [ProfilePreferencesController::class, 'show'])->name('profile.show');
    Route::patch('/profile/preferences', [ProfilePreferencesController::class, 'update'])->name('profile.preferences.update');

    Route::prefix('admin')->name('admin.')->middleware('can:access-admin')->group(function () {
        Route::get('/', [AdminController::class, 'index'])->name('index');
        Route::post('/tenants', [AdminController::class, 'storeTenant'])->name('tenants.store');
        Route::patch('/tenants/{team}', [AdminController::class, 'updateTenant'])->name('tenants.update');
        Route::patch('/settings', [AdminController::class, 'updateSettings'])->name('settings.update');
        Route::patch('/users/{user}/role', [AdminController::class, 'updateUserRole'])->name('users.role');
        Route::delete('/users/{user}', [AdminController::class, 'destroyUser'])->name('users.destroy');
    });
});

require __DIR__.'/settings.php';
