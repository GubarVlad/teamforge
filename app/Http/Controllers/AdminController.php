<?php

namespace App\Http\Controllers;

use App\Models\PlatformSetting;
use App\Models\PracticeRoom;
use App\Models\Team;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function index(Request $request): Response
    {
        $teams = Team::query()->withCount('members')->orderBy('id')->get();
        $users = User::query()->orderByDesc('id')->get([
            'id', 'name', 'email', 'role', 'codeforces_handle', 'atcoder_handle', 'locale', 'created_at',
        ]);

        $activeRoomsCount = PracticeRoom::query()->where('status', 'active')->count();
        $totalRoomsCount = PracticeRoom::query()->count();

        return Inertia::render('admin/index', [
            'tab' => $request->query('tab', 'overview'),
            'teams' => $teams,
            'users' => $users,
            'metrics' => [
                'active_workspaces' => 248 + max(0, $teams->count() - 5),
                'monthly_contests' => 1284 + $totalRoomsCount,
                'cloud_free' => 196 + $teams->where('tier', 'Cloud Free')->count(),
                'pro_campus' => 52 + $teams->whereIn('tier', ['Pro', 'Campus'])->count(),
                'active_rooms' => $activeRoomsCount,
                'registered_users' => $users->count(),
            ],
            'settings' => [
                'admission_policies' => PlatformSetting::getValue('admission_policies', [
                    'allow_owner_invitations' => true,
                    'require_verified_campus_domain' => true,
                    'self_service_org_creation' => false,
                ]),
                'adapter_settings' => PlatformSetting::getValue('adapter_settings', [
                    'scheduled_source_refresh' => true,
                    'enforce_practice_only_submissions' => true,
                    'enable_atcoder_adapter' => true,
                ]),
                'recovery_policy' => PlatformSetting::getValue('recovery_policy', [
                    'require_channel_authorization' => true,
                    'restart_unhealthy_workers' => true,
                    'pause_new_background_jobs' => false,
                ]),
                'alerts_maintenance' => PlatformSetting::getValue('alerts_maintenance', [
                    'notify_platform_owners' => true,
                    'alert_on_latency_500ms' => true,
                    'read_only_maintenance_mode' => false,
                ]),
            ],
        ]);
    }

    public function storeTenant(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'tag' => ['required', 'string', 'max:16'],
            'type' => ['required', 'in:Team,University'],
            'tier' => ['required', 'in:Community MIT,Cloud Free,Pro,Campus'],
            'monthly_contest_limit' => ['required', 'integer', 'min:1', 'max:10000'],
            'retention_days' => ['required', 'integer', 'min:7', 'max:3650'],
        ]);

        Team::create([
            'owner_id' => $request->user()?->id,
            'name' => $data['name'],
            'tag' => strtoupper($data['tag']),
            'type' => $data['type'],
            'tier' => $data['tier'],
            'status' => 'Active',
            'monthly_contest_limit' => $data['monthly_contest_limit'],
            'monthly_contests_used' => 0,
            'retention_days' => $data['retention_days'],
            'ghost_match_enabled' => in_array($data['tier'], ['Pro', 'Campus'], true),
            'pdf_export_enabled' => in_array($data['tier'], ['Pro', 'Campus'], true),
            'multi_tenancy_enabled' => $data['tier'] === 'Campus',
            'invite_code' => 'TF-'.strtoupper(Str::random(6)),
        ]);

        return back()->with('success', "Workspace \"{$data['name']}\" added to database.");
    }

    public function updateTenant(Request $request, Team $team): RedirectResponse
    {
        $data = $request->validate([
            'tier' => ['sometimes', 'in:Community MIT,Cloud Free,Pro,Campus'],
            'status' => ['sometimes', 'in:Active,Pending,Suspended'],
            'monthly_contest_limit' => ['sometimes', 'integer', 'min:1', 'max:10000'],
            'retention_days' => ['sometimes', 'integer', 'min:7', 'max:3650'],
            'ghost_match_enabled' => ['sometimes', 'boolean'],
            'pdf_export_enabled' => ['sometimes', 'boolean'],
            'multi_tenancy_enabled' => ['sometimes', 'boolean'],
        ]);

        $team->update($data);

        return back()->with('success', "Quota & capabilities updated for {$team->tag}.");
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'key' => ['required', 'in:admission_policies,adapter_settings,recovery_policy,alerts_maintenance'],
            'value' => ['required', 'array'],
        ]);

        PlatformSetting::setValue($data['key'], $data['value']);

        return back()->with('success', 'Platform settings saved.');
    }

    public function updateUserRole(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'role' => ['required', 'in:owner,admin,member'],
        ]);

        $user->update(['role' => $data['role']]);

        return back()->with('success', "Updated role for {$user->name}.");
    }

    public function destroyUser(Request $request, User $user): RedirectResponse
    {
        if ($request->user()?->id === $user->id) {
            return back()->with('status', 'Cannot delete your own active account.');
        }

        $user->delete();

        return back()->with('success', 'User removed from database.');
    }
}
