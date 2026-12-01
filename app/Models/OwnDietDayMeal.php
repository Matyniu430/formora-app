<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OwnDietDayMeal extends Model
{
    public $fillable = ['calories','protein','fat','carbohydrates','customer_id','date'];
    public $timestamps = false;
    //
}
