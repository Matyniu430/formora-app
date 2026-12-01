<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExerciseTest extends Model
{
    protected $fillable = ['base_exercise_id', 'exercise_id'];
    protected $hidden = ['pivot_base_exercise_id', 'pivot_exercise_id'];
    protected $table = 'exercise_test';
    public $timestamps = false;

    public function baseExercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class, 'base_exercise_id');
    }

    public function testExercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class,'exercise_id');
    }
}
