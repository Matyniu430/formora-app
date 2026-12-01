<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DishChangeRequest extends Model
{
    public $fillable = ['reason','diet_day_meal_id'];
    public $timestamps = false;

    public function Meal() : BelongsTo {
        return $this->belongsTo(DietDayMeal::class);
    }
}
