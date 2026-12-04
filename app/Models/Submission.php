<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Submission extends Model
{
    use HasFactory;

    protected $guarded = [];

    public function room(): BelongsTo
    {
        return $this->belongsTo(PracticeRoom::class, 'practice_room_id');
    }

    public function problem(): BelongsTo
    {
        return $this->belongsTo(RoomProblem::class, 'room_problem_id');
    }
}
