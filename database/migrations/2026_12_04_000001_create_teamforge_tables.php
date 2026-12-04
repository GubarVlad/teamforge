<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('member')->after('email');
            $table->string('title')->nullable()->after('role');
            $table->string('codeforces_handle')->nullable()->after('title');
            $table->string('atcoder_handle')->nullable()->after('codeforces_handle');
            $table->string('avatar_url')->nullable()->after('atcoder_handle');
            $table->string('default_language')->default('C++20')->after('avatar_url');
            $table->string('other_runtimes')->default('Python 3 · PyPy3')->after('default_language');
            $table->string('editor_theme')->default('Light')->after('other_runtimes');
            $table->string('editor_font')->default('Roboto Mono · 14 px')->after('editor_theme');
            $table->boolean('handoff_sound')->default(true)->after('editor_font');
            $table->boolean('slot_ending_alert')->default(true)->after('handoff_sound');
            $table->boolean('practice_summary')->default(true)->after('slot_ending_alert');
            $table->string('default_workspace')->default('NORTH / Cloud')->after('practice_summary');
            $table->string('hosting_preference')->default('TeamForge Cloud')->after('default_workspace');
            $table->string('default_queue_strategy')->default('FIFO · 15-minute slots')->after('hosting_preference');
            $table->string('locale')->default('en')->after('default_queue_strategy');
        });

        Schema::create('teams', function (Blueprint $table) {
            $table->id();
            $table->foreignId('owner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('tag', 24);
            $table->string('type')->default('Team');
            $table->string('tier')->default('Pro');
            $table->string('status')->default('Active');
            $table->string('target_format')->default('ICPC Style 5h');
            $table->string('contest_source')->default('Codeforces API');
            $table->string('alternative_adapter')->default('AtCoder');
            $table->string('queue_strategy')->default('FIFO');
            $table->integer('slot_duration_minutes')->default(15);
            $table->integer('grace_period_seconds')->default(60);
            $table->string('timeout_behavior')->default('OverdueState · notify team');
            $table->integer('monthly_contest_limit')->default(50);
            $table->integer('monthly_contests_used')->default(0);
            $table->integer('retention_days')->default(180);
            $table->boolean('ghost_match_enabled')->default(true);
            $table->boolean('pdf_export_enabled')->default(true);
            $table->boolean('multi_tenancy_enabled')->default(false);
            $table->string('invite_code')->unique();
            $table->integer('practice_rating')->default(1640);
            $table->integer('solve_rate')->default(72);
            $table->integer('avg_penalty_minutes')->default(38);
            $table->integer('workstation_balance')->default(94);
            $table->timestamps();
        });

        Schema::create('team_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('team_id')->constrained('teams')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name');
            $table->string('handle');
            $table->string('role')->default('Competitor');
            $table->string('status')->default('Joined');
            $table->integer('solved_count')->default(0);
            $table->string('avg_slot')->default('14:00');
            $table->integer('overdue_count')->default(0);
            $table->integer('dp_acc')->default(80);
            $table->integer('graphs_acc')->default(80);
            $table->integer('ds_acc')->default(80);
            $table->integer('math_acc')->default(80);
            $table->timestamps();
        });

        Schema::create('practice_rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('team_id')->constrained('teams')->cascadeOnDelete();
            $table->string('name');
            $table->string('mode')->default('ICPC 5h');
            $table->string('status')->default('active');
            $table->string('invite_code')->unique();
            $table->integer('total_duration_seconds')->default(18000);
            $table->integer('remaining_seconds')->default(11924);
            $table->integer('slot_duration_minutes')->default(15);
            $table->integer('grace_period_seconds')->default(60);
            $table->string('queue_strategy')->default('FIFO');
            $table->string('problem_source')->default('Codeforces API');
            $table->string('difficulty_range')->default('1800–2000');
            $table->json('selected_tags')->nullable();
            $table->foreignId('active_holder_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('active_holder_name')->default('Alex');
            $table->string('workstation_state')->default('occupied');
            $table->integer('slot_remaining_seconds')->default(700);
            $table->string('code_language')->default('C++20');
            $table->longText('current_code')->nullable();
            $table->longText('scratch_notes')->nullable();
            $table->json('scratch_checklist')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->timestamps();
        });

        Schema::create('room_problems', function (Blueprint $table) {
            $table->id();
            $table->foreignId('practice_room_id')->constrained('practice_rooms')->cascadeOnDelete();
            $table->string('code', 4);
            $table->string('external_id')->nullable();
            $table->string('title');
            $table->integer('rating')->default(1800);
            $table->string('time_limit')->default('2 sec');
            $table->string('memory_limit')->default('256 MB');
            $table->text('statement')->nullable();
            $table->text('input_spec')->nullable();
            $table->text('output_spec')->nullable();
            $table->string('constraints')->nullable();
            $table->text('sample_input')->nullable();
            $table->text('sample_output')->nullable();
            $table->string('status')->default('unattempted');
            $table->string('solved_by_name')->nullable();
            $table->timestamps();
        });

        Schema::create('keyboard_queue_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('practice_room_id')->constrained('practice_rooms')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('member_name');
            $table->integer('position')->default(1);
            $table->string('mode')->default('ready');
            $table->string('status')->default('waiting');
            $table->integer('remaining_seconds')->default(900);
            $table->timestamps();
        });

        Schema::create('submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('practice_room_id')->constrained('practice_rooms')->cascadeOnDelete();
            $table->foreignId('room_problem_id')->constrained('room_problems')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('member_name');
            $table->string('language')->default('C++20');
            $table->longText('code');
            $table->string('verdict')->default('AC');
            $table->integer('runtime_ms')->default(15);
            $table->integer('memory_kb')->default(2800);
            $table->integer('elapsed_seconds')->default(0);
            $table->timestamps();
        });

        Schema::create('telemetry_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('practice_room_id')->constrained('practice_rooms')->cascadeOnDelete();
            $table->string('member_name');
            $table->string('event_type');
            $table->string('problem_code')->nullable();
            $table->string('label');
            $table->string('detail')->nullable();
            $table->integer('elapsed_seconds')->default(0);
            $table->integer('duration_seconds')->default(0);
            $table->timestamps();
        });

        Schema::create('platform_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->json('value')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_settings');
        Schema::dropIfExists('telemetry_events');
        Schema::dropIfExists('submissions');
        Schema::dropIfExists('keyboard_queue_entries');
        Schema::dropIfExists('room_problems');
        Schema::dropIfExists('practice_rooms');
        Schema::dropIfExists('team_members');
        Schema::dropIfExists('teams');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'role',
                'title',
                'codeforces_handle',
                'atcoder_handle',
                'avatar_url',
                'default_language',
                'other_runtimes',
                'editor_theme',
                'editor_font',
                'handoff_sound',
                'slot_ending_alert',
                'practice_summary',
                'default_workspace',
                'hosting_preference',
                'default_queue_strategy',
                'locale',
            ]);
        });
    }
};
