<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('practice_rooms', function (Blueprint $table) {
            $table->timestamp('slot_started_at')->nullable()->after('started_at');
        });
    }

    public function down(): void
    {
        Schema::table('practice_rooms', function (Blueprint $table) {
            $table->dropColumn('slot_started_at');
        });
    }
};
