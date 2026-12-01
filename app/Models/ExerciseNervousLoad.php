<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExerciseNervousLoad extends Model
{
    protected $fillable = ['exercise_id','nervous_load_id'];
    public $timestamps = false;
    protected $table = 'exercise_nervous_load';
}
