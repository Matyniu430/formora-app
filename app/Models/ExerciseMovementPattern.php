<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExerciseMovementPattern extends Model
{
    protected $fillable = ['exercise_id','movement_pattern_id'];
    public $timestamps = false;
    protected $table = 'exercise_movement_pattern';
}
