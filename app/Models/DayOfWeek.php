<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DayOfWeek extends Model
{
    protected $fillable = ['index','name'];
    protected $table = "days_of_week";
    public $timestamps = false;
    //
}
