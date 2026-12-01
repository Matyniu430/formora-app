<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TrainingDayExercise extends Model
{
    protected $fillable = ['order','rpe_scale','sets_count','reps_count','break_length_seconds','exercise_id','training_id'];
    public $timestamps = false;
    
    public function exercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class);
    }

    public function training() : BelongsTo
    {
        return $this->belongsTo(Training::class);
    }
}
