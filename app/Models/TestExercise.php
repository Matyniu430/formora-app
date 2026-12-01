<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TestExercise extends Model
{
    protected $fillable = ['base_exercise_id','exercise_id'];
    protected $table = 'test_exercise';
    public $timestamps = false;

    public function baseExercise() : BelongsTo {
        return $this->belongsTo(Exercise::class,'base_exercise_id');
    }

    public function exerciseTest() : BelongsTo {
        return $this->belongsTo(Exercise::class,'exercise_id');
    }
}
