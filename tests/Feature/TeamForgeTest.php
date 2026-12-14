<?php

use App\Models\PracticeRoom;
use App\Models\Team;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

it('renders public pages for guests', function (string $url) {
    $this->get($url)->assertOk();
})->with([
    '/',
    '/login',
    '/register',
]);

it('keeps active room data out of the landing page', function (bool $signedIn) {
    $room = PracticeRoom::query()->where('status', 'active')->firstOrFail();

    if ($signedIn) {
        $this->actingAs(User::factory()->create());
    }

    $this->get('/')
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->missing('previewRoom')
            ->missing('previewTeam'))
        ->assertDontSee($room->invite_code);
})->with([
    'guest' => [false],
    'signed-in user without a team' => [true],
]);

it('redirects guests to login for protected TeamForge pages', function (string $url) {
    $this->get($url)->assertRedirect('/login');
})->with([
    '/workspace',
    '/mobile',
    '/team',
    '/team/create',
    '/rooms/create',
    '/analytics',
    '/analytics/advisor',
    '/profile',
    '/admin',
]);

it('rejects login with wrong credentials', function () {
    $response = $this->post('/login', [
        'email' => 'alex@teamforge.app',
        'password' => 'wrong-password',
    ]);

    $response->assertSessionHasErrors('email');
    $this->assertGuest();
});

it('authenticates user with valid credentials and renders all pages', function () {
    $this->post('/login', [
        'email' => 'alex@teamforge.app',
        'password' => 'password',
    ])->assertRedirect('/workspace');

    $this->assertAuthenticated();

    foreach (['/workspace', '/mobile', '/team', '/team/create', '/rooms/create', '/analytics', '/analytics/advisor', '/profile', '/admin'] as $url) {
        $this->get($url)->assertOk();
    }
});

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
    $this->assertAuthenticated();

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
    $user = User::query()->where('email', 'alex@teamforge.app')->firstOrFail();
    $this->actingAs($user);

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
        'code' => "print('6 9 5 8 8')",
        'language' => 'Python 3',
        'member_name' => 'Elena',
    ])->assertRedirect();

    $problem->refresh();
    expect($problem->status)->toBe('solved');
    expect($problem->solved_by_name)->toBe('Elena');

    // Test real Compilation Error (CE) & Wrong Answer (WA) via CodeRunnerService
    $ce = $this->postJson('/workspace/run-samples', [
        'room_id' => $room->id,
        'problem_id' => $problem->id,
        'code' => 'int main() { broken syntax',
        'language' => 'C++20',
    ]);
    $ce->assertOk()->assertJson(['passed' => false, 'verdict' => 'CE']);

    $wa = $this->postJson('/workspace/run-samples', [
        'room_id' => $room->id,
        'problem_id' => $problem->id,
        'code' => "print('1 2 3')",
        'language' => 'Python 3',
    ]);
    $wa->assertOk()->assertJson(['passed' => false, 'verdict' => 'WA']);
});

it('creates tenants, updates quotas, and manages user roles in admin console', function () {
    $user = User::query()->where('email', 'alex@teamforge.app')->firstOrFail();
    $this->actingAs($user);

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

    $elena = User::query()->where('email', 'elena@teamforge.app')->firstOrFail();
    $this->patch("/admin/users/{$elena->id}/role", [
        'role' => 'admin',
    ])->assertRedirect();

    expect($elena->fresh()->role)->toBe('admin');
});

it('lets a newly registered user create a team, invite members, and join by invite code', function () {
    $newUser = User::factory()->create([
        'name' => 'Dmitry Sokolov',
        'email' => 'dmitry@teamforge.app',
        'codeforces_handle' => 'dmitry_s',
    ]);

    $this->actingAs($newUser);

    // Initially user has no teams
    $this->get('/team')->assertOk();

    // Create a new team with an invited teammate
    $this->post('/team', [
        'name' => 'Moscow Lions',
        'tag' => 'LIONS',
        'target_format' => 'ICPC Style 5h',
        'contest_source' => 'Codeforces API',
        'alternative_adapter' => 'AtCoder',
        'queue_strategy' => 'FIFO',
        'slot_duration_minutes' => 15,
        'grace_period_seconds' => 60,
        'timeout_behavior' => 'OverdueState · notify team',
        'members' => [
            ['name' => 'Dmitry Sokolov', 'handle' => 'dmitry_s', 'role' => 'Team lead'],
            ['name' => 'Elena Petrova', 'handle' => 'elena_p', 'role' => 'Competitor'],
        ],
    ])->assertRedirect();

    $team = Team::query()->where('tag', 'LIONS')->firstOrFail();
    expect($team->owner_id)->toBe($newUser->id);
    expect($team->members()->count())->toBe(2);

    // Invite another member
    $this->post("/team/{$team->id}/members", [
        'name' => 'Test Teammate',
        'handle' => 'test_cf',
        'role' => 'Competitor',
    ])->assertRedirect();

    expect($team->members()->count())->toBe(3);

    // Join NORTH team by invite code
    $this->post('/team/join', [
        'invite_code' => 'TF-NORTH-2026',
    ])->assertRedirect();

    $north = Team::query()->where('tag', 'NORTH')->firstOrFail();
    expect($north->members()->where('user_id', $newUser->id)->exists())->toBeTrue();
});

it('isolates rooms by team and allows joining a room by invite code', function () {
    $outsider = User::factory()->create([
        'name' => 'Outsider User',
        'email' => 'outsider@teamforge.app',
        'codeforces_handle' => 'outsider_cf',
    ]);

    $this->actingAs($outsider);

    // Outsider sees empty state on workspace & mobile
    $this->get('/workspace')->assertOk();
    $this->get('/mobile')->assertOk();

    // Outsider cannot access NORTH's active room directly (403)
    $northRoom = PracticeRoom::query()->where('invite_code', 'TF-849-ICPC')->firstOrFail();
    $this->get("/workspace?room={$northRoom->id}")->assertForbidden();

    // Outsider joins room by invite code
    $this->post('/rooms/join', [
        'invite_code' => 'TF-849-ICPC',
    ])->assertRedirect("/workspace?room={$northRoom->id}");

    // Now outsider can view the room and is in the queue
    $this->get("/workspace?room={$northRoom->id}")->assertOk();
    expect($northRoom->queueEntries()->where('user_id', $outsider->id)->exists())->toBeTrue();
});

it('fetches problems from CodeforcesAdapter and finishes a room early with results', function () {
    $alex = User::query()->where('email', 'alex@teamforge.app')->firstOrFail();
    $this->actingAs($alex);

    $search = $this->getJson('/api/adapters/codeforces/search?ids=20C,449B');
    $search->assertOk()
        ->assertJsonStructure(['problems' => [['external_id', 'title', 'rating', 'url']]]);

    $room = PracticeRoom::query()->where('invite_code', 'TF-849-ICPC')->firstOrFail();
    $this->post('/workspace/finish', [
        'room_id' => $room->id,
        'reason' => 'early',
    ])->assertRedirect("/workspace?room={$room->id}");

    expect($room->fresh()->status)->toBe('completed');
    expect($room->fresh()->ended_at)->not->toBeNull();
    $this->get("/workspace?room={$room->id}")->assertOk();
});

it('forbids regular members from viewing or changing admin data', function () {
    $member = User::query()->where('email', 'elena@teamforge.app')->firstOrFail();
    $team = Team::query()->where('tag', 'NORTH')->firstOrFail();

    $this->actingAs($member)->get('/admin')->assertForbidden();
    $this->post('/admin/tenants')->assertForbidden();
    $this->patch("/admin/tenants/{$team->id}")->assertForbidden();
    $this->patch('/admin/settings')->assertForbidden();
    $this->patch("/admin/users/{$member->id}/role")->assertForbidden();
    $this->delete("/admin/users/{$member->id}")->assertForbidden();
});

it('allows platform administrators to access the admin panel', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)->get('/admin')->assertOk();
});

it('shows empty analytics and advisor pages to users without a team', function () {
    $this->actingAs(User::factory()->create());

    $this->get('/analytics')->assertInertia(fn (Assert $page) => $page
        ->component('analytics/index')
        ->where('room', null)
        ->has('events', 0));

    $this->get('/analytics/advisor')->assertInertia(fn (Assert $page) => $page
        ->component('analytics/advisor')
        ->where('team', null));
});

it('limits analytics and advisor to teams the user belongs to', function () {
    $member = User::query()->where('email', 'elena@teamforge.app')->firstOrFail();
    $ownRoom = PracticeRoom::query()->where('invite_code', 'TF-823-ICPC')->firstOrFail();
    $foreignTeam = Team::query()->where('tag', 'KYOTO')->firstOrFail();
    $foreignRoom = $ownRoom->replicate()->fill([
        'team_id' => $foreignTeam->id,
        'invite_code' => 'TF-FOREIGN-ROOM',
    ]);
    $foreignRoom->save();

    $foreignRoom->telemetryEvents()->save($ownRoom->telemetryEvents()->firstOrFail()->replicate()->fill([
        'label' => 'Foreign team event',
    ]));

    $this->actingAs($member)->get('/analytics')->assertInertia(fn (Assert $page) => $page
        ->component('analytics/index')
        ->where('room.id', $ownRoom->id)
        ->where('room.team_id', $ownRoom->team_id)
        ->where('events.0.practice_room_id', $ownRoom->id)
        ->where('events', fn ($events): bool => collect($events)->every(
            fn (array $event): bool => $event['practice_room_id'] === $ownRoom->id
        )));

    $this->get('/analytics/advisor')->assertInertia(fn (Assert $page) => $page
        ->component('analytics/advisor')
        ->where('team.id', $ownRoom->team_id)
        ->missing('team.members'));

    $this->get("/analytics/advisor?team={$foreignTeam->id}")->assertNotFound();
});

it('shows analytics for a team owner without requiring a membership row', function () {
    $owner = User::factory()->create();
    $room = PracticeRoom::query()->where('invite_code', 'TF-823-ICPC')->firstOrFail();
    $room->team->update(['owner_id' => $owner->id]);

    $this->actingAs($owner)->get('/analytics')->assertInertia(fn (Assert $page) => $page
        ->component('analytics/index')
        ->where('room.id', $room->id));

    $this->get("/analytics/advisor?team={$room->team_id}")->assertInertia(fn (Assert $page) => $page
        ->component('analytics/advisor')
        ->where('team.id', $room->team_id));
});
