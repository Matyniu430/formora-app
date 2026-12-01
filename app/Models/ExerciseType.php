<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExerciseType extends Model
{
    protected $fillable = ['exercise_id','type_id'];
    public $timestamps = false;
    protected $table = 'exercise_type';
}
