<?php

use App\Models\PracticeRoom;
use App\Models\Team;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

it('renders all TeamForge pages', function (string $url) {
    $this->get($url)->assertOk();
})->with([
    '/',
    '/workspace',
    '/workspace?view=paper',
    '/workspace?view=reader',
    '/mobile',
    '/team',
    '/team/create',
    '/rooms/create',
    '/analytics',
    '/analytics/advisor',
    '/profile',
    '/admin',
    '/login',
    '/register',
]);

it('registers a new user into the database and redirects to workspace', function () {
    $response = $this->post('/register', [
        'name' => 'Ivan Ivanov',
        'email' => 'ivan@teamforge.app',
        'codeforces_handle' => 'ivan_cf',
        'atcoder_handle' => 'ivan_ac',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'locale' => 'ru',
    ]);

    $response->assertRedirect('/workspace');

    $this->assertDatabaseHas('users', [
        'email' => 'ivan@teamforge.app',
        'codeforces_handle' => 'ivan_cf',
        'atcoder_handle' => 'ivan_ac',
        'locale' => 'ru',
    ]);
});

it('switches locale between en and ru', function () {
    $this->post('/locale', ['locale' => 'ru'])->assertRedirect();
    expect(session('locale'))->toBe('ru');

    $this->post('/locale', ['locale' => 'en'])->assertRedirect();
    expect(session('locale'))->toBe('en');
});

it('handles keyboard queue handoff and submission in workspace', function () {
    $room = PracticeRoom::query()->where('status', 'active')->firstOrFail();
    $problem = $room->problems()->where('code', 'E')->firstOrFail();

    expect($room->active_holder_name)->toBe('Alex');

    $this->post('/workspace/queue/release', [
        'room_id' => $room->id,
    ])->assertRedirect();

    $room->refresh();
    expect($room->active_holder_name)->toBe('Elena');

    $this->post('/workspace/submit', [
        'room_id' => $room->id,
        'problem_id' => $problem->id,
        'code' => str_repeat("int main() { return 0; }\n", 3),
        'language' => 'C++20',
        'member_name' => 'Elena',
    ])->assertRedirect();

    $problem->refresh();
    expect($problem->status)->toBe('solved');
    expect($problem->solved_by_name)->toBe('Elena');
});

it('creates tenants, updates quotas, and manages user roles in admin console', function () {
    $this->post('/admin/tenants', [
        'name' => 'MSU Competitive',
        'tag' => 'MSU',
        'type' => 'University',
        'tier' => 'Campus',
        'monthly_contest_limit' => 500,
        'retention_days' => 365,
    ])->assertRedirect();

    $this->assertDatabaseHas('teams', [
        'tag' => 'MSU',
        'tier' => 'Campus',
    ]);

    $team = Team::query()->where('tag', 'MSU')->firstOrFail();
    $this->patch("/admin/tenants/{$team->id}", [
        'monthly_contest_limit' => 750,
    ])->assertRedirect();

    expect($team->fresh()->monthly_contest_limit)->toBe(750);

    $user = User::query()->where('email', 'elena@teamforge.app')->firstOrFail();
    $this->patch("/admin/users/{$user->id}/role", [
        'role' => 'admin',
    ])->assertRedirect();

    expect($user->fresh()->role)->toBe('admin');
});
