<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExerciseSecondaryMuscleGroup extends Model
{
    protected $fillable = ['exercise_id','muscle_group_id'];
    public $timestamps = false;
    protected $table = 'exercise_secondary_muscle_group';
    //
}
