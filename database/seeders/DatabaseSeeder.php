<?php

namespace Database\Seeders;

use App\Models\KeyboardQueueEntry;
use App\Models\PlatformSetting;
use App\Models\PracticeRoom;
use App\Models\RoomProblem;
use App\Models\Submission;
use App\Models\Team;
use App\Models\TeamMember;
use App\Models\TelemetryEvent;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $alex = User::create([
            'name' => 'Alex Chen',
            'email' => 'alex@teamforge.app',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'role' => 'owner',
            'title' => 'ICPC Competitor / Team Lead',
            'codeforces_handle' => 'alex_c',
            'atcoder_handle' => 'alex_chen',
            'avatar_url' => '/images/alex-chen.png',
            'default_language' => 'C++20',
            'other_runtimes' => 'Python 3 · PyPy3',
            'editor_theme' => 'Light',
            'editor_font' => 'Roboto Mono · 14 px',
            'handoff_sound' => true,
            'slot_ending_alert' => true,
            'practice_summary' => true,
            'default_workspace' => 'NORTH / Cloud',
            'hosting_preference' => 'TeamForge Cloud',
            'default_queue_strategy' => 'FIFO · 15-minute slots',
            'locale' => 'en',
        ]);

        $elena = User::create([
            'name' => 'Elena Petrova',
            'email' => 'elena@teamforge.app',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'role' => 'member',
            'title' => 'ICPC Competitor',
            'codeforces_handle' => 'elena_p',
            'atcoder_handle' => 'elena_petrova',
            'locale' => 'ru',
        ]);

        $marcus = User::create([
            'name' => 'Marcus Reed',
            'email' => 'marcus@teamforge.app',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'role' => 'member',
            'title' => 'ICPC Competitor',
            'codeforces_handle' => 'marcus_r',
            'atcoder_handle' => 'marcus_reed',
            'locale' => 'en',
        ]);

        $north = Team::create([
            'owner_id' => $alex->id,
            'name' => 'Northern Algorithms',
            'tag' => 'NORTH',
            'type' => 'Team',
            'tier' => 'Pro',
            'status' => 'Active',
            'target_format' => 'ICPC Style 5h',
            'contest_source' => 'Codeforces API',
            'alternative_adapter' => 'AtCoder',
            'queue_strategy' => 'FIFO',
            'slot_duration_minutes' => 15,
            'grace_period_seconds' => 60,
            'timeout_behavior' => 'OverdueState · notify team',
            'monthly_contest_limit' => 50,
            'monthly_contests_used' => 18,
            'retention_days' => 180,
            'ghost_match_enabled' => true,
            'pdf_export_enabled' => true,
            'multi_tenancy_enabled' => false,
            'invite_code' => 'TF-NORTH-2026',
            'practice_rating' => 1640,
            'solve_rate' => 72,
            'avg_penalty_minutes' => 38,
            'workstation_balance' => 94,
        ]);

        Team::create([
            'owner_id' => $alex->id,
            'name' => 'Kyoto Algorithms Club',
            'tag' => 'KYOTO',
            'type' => 'University',
            'tier' => 'Campus',
            'status' => 'Active',
            'monthly_contest_limit' => 500,
            'monthly_contests_used' => 84,
            'retention_days' => 365,
            'ghost_match_enabled' => true,
            'pdf_export_enabled' => true,
            'multi_tenancy_enabled' => true,
            'invite_code' => 'TF-KYOTO-2026',
        ]);

        Team::create([
            'owner_id' => $elena->id,
            'name' => 'Recursive Raccoons',
            'tag' => 'RACC',
            'type' => 'Team',
            'tier' => 'Cloud Free',
            'status' => 'Active',
            'monthly_contest_limit' => 5,
            'monthly_contests_used' => 4,
            'retention_days' => 30,
            'ghost_match_enabled' => false,
            'pdf_export_enabled' => false,
            'multi_tenancy_enabled' => false,
            'invite_code' => 'TF-RACC-2026',
        ]);

        Team::create([
            'owner_id' => $alex->id,
            'name' => 'TUM Competitive Lab',
            'tag' => 'TUM',
            'type' => 'University',
            'tier' => 'Campus',
            'status' => 'Active',
            'monthly_contest_limit' => 500,
            'monthly_contests_used' => 62,
            'retention_days' => 365,
            'ghost_match_enabled' => true,
            'pdf_export_enabled' => true,
            'multi_tenancy_enabled' => true,
            'invite_code' => 'TF-TUM-2026',
        ]);

        Team::create([
            'owner_id' => $marcus->id,
            'name' => 'Three Pointers',
            'tag' => '3PTR',
            'type' => 'Team',
            'tier' => 'Cloud Free',
            'status' => 'Active',
            'monthly_contest_limit' => 5,
            'monthly_contests_used' => 1,
            'retention_days' => 30,
            'ghost_match_enabled' => false,
            'pdf_export_enabled' => false,
            'multi_tenancy_enabled' => false,
            'invite_code' => 'TF-3PTR-2026',
        ]);

        TeamMember::create([
            'team_id' => $north->id,
            'user_id' => $alex->id,
            'name' => 'Alex Chen',
            'handle' => 'alex_c',
            'role' => 'Team lead',
            'status' => 'Joined',
            'solved_count' => 31,
            'avg_slot' => '14:22',
            'overdue_count' => 1,
            'dp_acc' => 78,
            'graphs_acc' => 92,
            'ds_acc' => 81,
            'math_acc' => 75,
        ]);

        TeamMember::create([
            'team_id' => $north->id,
            'user_id' => $elena->id,
            'name' => 'Elena Petrova',
            'handle' => 'elena_p',
            'role' => 'Competitor',
            'status' => 'Joined',
            'solved_count' => 29,
            'avg_slot' => '13:48',
            'overdue_count' => 0,
            'dp_acc' => 94,
            'graphs_acc' => 84,
            'ds_acc' => 88,
            'math_acc' => 82,
        ]);

        TeamMember::create([
            'team_id' => $north->id,
            'user_id' => $marcus->id,
            'name' => 'Marcus Reed',
            'handle' => 'marcus_r',
            'role' => 'Competitor',
            'status' => 'Invite sent',
            'solved_count' => 26,
            'avg_slot' => '14:06',
            'overdue_count' => 2,
            'dp_acc' => 81,
            'graphs_acc' => 79,
            'ds_acc' => 92,
            'math_acc' => 96,
        ]);

        $defaultCode = <<<'CPP'
#include <bits/stdc++.h>
using namespace std;
using ll = long long;
const int N = 200005;
vector<int> g[N];
int n, sz[N]; ll ans[N];

void dfs(int u, int p) {
    sz[u] = 1;
    for (int v : g[u]) if (v != p) {
        dfs(v, u); sz[u] += sz[v];
        ans[u] += ans[v] + sz[v];
    }
}

void reroot(int u, int p) {
    for (int v : g[u]) if (v != p) {
        ans[v] = ans[u] + n - 2LL * sz[v];
        reroot(v, u);
    }
}
CPP;

        $room24 = PracticeRoom::create([
            'team_id' => $north->id,
            'name' => 'ICPC Training #24',
            'mode' => 'ICPC 5h',
            'status' => 'active',
            'invite_code' => 'TF-849-ICPC',
            'total_duration_seconds' => 18000,
            'remaining_seconds' => 11924,
            'slot_duration_minutes' => 15,
            'grace_period_seconds' => 60,
            'queue_strategy' => 'FIFO',
            'problem_source' => 'Codeforces API',
            'difficulty_range' => '1800–2000',
            'selected_tags' => ['Graphs', 'Shortest paths'],
            'active_holder_user_id' => $alex->id,
            'active_holder_name' => 'Alex',
            'workstation_state' => 'occupied',
            'slot_remaining_seconds' => 700,
            'code_language' => 'C++20',
            'current_code' => $defaultCode,
            'scratch_notes' => "1. Compute subtree sizes and the root's distance sum.\n2. Move the root across each edge.\n3. Update with ans[v] = ans[u] + n - 2 * size[v].",
            'scratch_checklist' => [
                ['id' => 1, 'text' => 'Derive the O(n) transition', 'done' => true],
                ['id' => 2, 'text' => 'Check n = 1 and a two-node tree', 'done' => true],
                ['id' => 3, 'text' => 'Walk through the sample by hand', 'done' => false],
                ['id' => 4, 'text' => 'Confirm 64-bit answer bounds', 'done' => false],
            ],
            'started_at' => now()->subMinutes(101),
        ]);

        $problemsData = [
            ['A', 'CF 1900A', 'Cover in Water', 1200, 'solved', 'Alex'],
            ['B', 'CF 1899B', '250 Thousand Tons of TNT', 1400, 'solved', 'Elena'],
            ['C', 'CF 1901C', 'Add, Divide and Floor', 1600, 'solved', 'Marcus'],
            ['D', 'CF 1133F2', 'Tree Distances', 1800, 'attempted', null],
            ['E', 'CF 20C', 'Dijkstra?', 1900, 'unattempted', null],
            ['F', 'CF 449B', 'Jzzhu and Cities', 2000, 'unattempted', null],
            ['G', 'CF 339D', 'Xenia and Bit Operations', 1700, 'unattempted', null],
            ['H', 'CF 706D', 'Vasiliy\'s Multiset', 1800, 'unattempted', null],
            ['I', 'CF 455A', 'Boredom', 1500, 'unattempted', null],
            ['J', 'CF 474D', 'Flowers', 1700, 'unattempted', null],
            ['K', 'CF 189A', 'Cut Ribbon', 1300, 'unattempted', null],
            ['L', 'CF 1352G', 'Special Permutation', 1600, 'unattempted', null],
        ];

        $problemD = null;
        foreach ($problemsData as [$code, $extId, $title, $rating, $status, $solvedBy]) {
            $prob = RoomProblem::create([
                'practice_room_id' => $room24->id,
                'code' => $code,
                'external_id' => $extId,
                'title' => $title,
                'rating' => $rating,
                'time_limit' => '2 sec',
                'memory_limit' => '256 MB',
                'statement' => $code === 'D'
                    ? 'You are given an undirected tree with n vertices. For each vertex, find the sum of its distances to every other vertex.'
                    : "Solve problem {$code} ({$title}) from {$extId} within the practice mirror without affecting official competitive ratings.",
                'input_spec' => $code === 'D'
                    ? 'The first line contains n. Each of the next n - 1 lines contains two vertices u and v, describing an edge.'
                    : 'Standard competitive programming input format. See constraints below.',
                'output_spec' => $code === 'D'
                    ? 'Print n integers: the sum of distances for vertices 1 through n.'
                    : 'Print a single line with the computed answer.',
                'constraints' => '1 <= n <= 2 * 10^5 · 1 <= u, v <= n',
                'sample_input' => "5\n1 2\n1 3\n3 4\n3 5",
                'sample_output' => '6 9 5 8 8',
                'status' => $status,
                'solved_by_name' => $solvedBy,
            ]);
            if ($code === 'D') {
                $problemD = $prob;
            }
        }

        KeyboardQueueEntry::create([
            'practice_room_id' => $room24->id,
            'user_id' => $alex->id,
            'member_name' => 'Alex',
            'position' => 1,
            'mode' => 'coding',
            'status' => 'active',
            'remaining_seconds' => 700,
        ]);
        KeyboardQueueEntry::create([
            'practice_room_id' => $room24->id,
            'user_id' => $elena->id,
            'member_name' => 'Elena',
            'position' => 2,
            'mode' => 'ready',
            'status' => 'waiting',
            'remaining_seconds' => 900,
        ]);
        KeyboardQueueEntry::create([
            'practice_room_id' => $room24->id,
            'user_id' => $marcus->id,
            'member_name' => 'Marcus',
            'position' => 3,
            'mode' => 'paper',
            'status' => 'waiting',
            'remaining_seconds' => 900,
        ]);

        if ($problemD) {
            Submission::create([
                'practice_room_id' => $room24->id,
                'room_problem_id' => $problemD->id,
                'user_id' => $alex->id,
                'member_name' => 'Alex',
                'language' => 'C++20',
                'code' => $defaultCode,
                'verdict' => 'AC',
                'runtime_ms' => 15,
                'memory_kb' => 2867,
                'elapsed_seconds' => 4800,
            ]);
        }

        $room23 = PracticeRoom::create([
            'team_id' => $north->id,
            'name' => 'ICPC Training #23',
            'mode' => 'ICPC 5h',
            'status' => 'completed',
            'invite_code' => 'TF-823-ICPC',
            'total_duration_seconds' => 18000,
            'remaining_seconds' => 0,
            'slot_duration_minutes' => 15,
            'grace_period_seconds' => 60,
            'queue_strategy' => 'FIFO',
            'problem_source' => 'Codeforces API',
            'difficulty_range' => '1800–2000',
            'selected_tags' => ['Graphs', 'DP'],
            'active_holder_name' => 'Alex',
            'workstation_state' => 'free',
            'slot_remaining_seconds' => 0,
            'started_at' => now()->subDays(6)->subHours(5),
            'ended_at' => now()->subDays(6),
        ]);

        $telemetryItems = [
            ['Alex', 'ac', 'A', 'First accepted solution', 'Sample & hidden tests passed', 492, 1140],
            ['Elena', 'ac', 'B', 'Accepted on first attempt', 'Clean implementation', 1800, 1320],
            ['Marcus', 'wa', 'C', 'Boundary case missed; accepted at 00:58:40', 'Off-by-one on n = 1', 3066, 900],
            ['Team', 'stall', null, 'Queue empty · 08:00 until next coding interval', 'No ready solution at hand-off', 3780, 480],
            ['Alex', 'ac', 'D', 'Rerooting DP accepted', '14 ms runtime', 5400, 1200],
            ['Elena', 'ac', 'E', 'Shortest path accepted', 'Dijkstra + priority queue', 7200, 1100],
            ['Marcus', 'ac', 'F', 'Segment tree accepted', 'Lazy propagation', 9100, 1250],
            ['Alex', 'wa', 'G', 'Wrong answer on test 14', 'Overflow in 32-bit int', 10800, 1000],
            ['Elena', 'ac', 'H', 'Trie accepted', 'Bitwise XOR max', 12400, 1150],
            ['Marcus', 'wa', 'I', 'TLE on test 22', 'Needs O(n log n) optimization', 14200, 960],
        ];

        foreach ($telemetryItems as [$member, $type, $prob, $label, $detail, $elapsed, $dur]) {
            TelemetryEvent::create([
                'practice_room_id' => $room23->id,
                'member_name' => $member,
                'event_type' => $type,
                'problem_code' => $prob,
                'label' => $label,
                'detail' => $detail,
                'elapsed_seconds' => $elapsed,
                'duration_seconds' => $dur,
            ]);
        }

        PlatformSetting::setValue('admission_policies', [
            'allow_owner_invitations' => true,
            'require_verified_campus_domain' => true,
            'self_service_org_creation' => false,
        ]);

        PlatformSetting::setValue('adapter_settings', [
            'scheduled_source_refresh' => true,
            'enforce_practice_only_submissions' => true,
            'enable_atcoder_adapter' => true,
        ]);

        PlatformSetting::setValue('recovery_policy', [
            'require_channel_authorization' => true,
            'restart_unhealthy_workers' => true,
            'pause_new_background_jobs' => false,
        ]);

        PlatformSetting::setValue('alerts_maintenance', [
            'notify_platform_owners' => true,
            'alert_on_latency_500ms' => true,
            'read_only_maintenance_mode' => false,
        ]);
    }
}
