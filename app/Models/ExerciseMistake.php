<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExerciseMistake extends Model
{
    protected $fillable = ['exercise_id','mistake_id'];
    protected $table = 'exercise_mistake';
    public $timestamps = false;
}
