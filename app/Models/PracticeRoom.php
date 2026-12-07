<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PracticeRoom extends Model
{
    use HasFactory;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'selected_tags' => 'array',
            'scratch_checklist' => 'array',
            'started_at' => 'datetime',
            'slot_started_at' => 'datetime',
            'ended_at' => 'datetime',
        ];
    }

    public function syncLiveTimers(): void
    {
        if ($this->status !== 'active' || ! $this->started_at) {
            return;
        }

        $elapsed = max(0, (int) $this->started_at->diffInSeconds(now(), false));
        $liveRemaining = max(0, $this->total_duration_seconds - $elapsed);

        $slotStart = $this->slot_started_at ?? $this->started_at;
        $slotElapsed = max(0, (int) $slotStart->diffInSeconds(now(), false));
        $slotTotal = $this->slot_duration_minutes * 60;
        $liveSlotRemaining = max(0, $slotTotal - $slotElapsed);

        $this->remaining_seconds = $liveRemaining;
        $this->slot_remaining_seconds = $liveSlotRemaining;

        if ($liveSlotRemaining === 0 && $this->workstation_state === 'occupied') {
            $this->workstation_state = 'overdue';
        }
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    public function activeHolder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'active_holder_user_id');
    }

    public function problems(): HasMany
    {
        return $this->hasMany(RoomProblem::class)->orderBy('code');
    }

    public function queueEntries(): HasMany
    {
        return $this->hasMany(KeyboardQueueEntry::class)->orderBy('position');
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(Submission::class)->latest();
    }

    public function telemetryEvents(): HasMany
    {
        return $this->hasMany(TelemetryEvent::class)->orderBy('elapsed_seconds');
    }
}
