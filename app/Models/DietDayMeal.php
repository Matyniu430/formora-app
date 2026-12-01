<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class DietDayMeal extends Model
{
    protected $fillable = [
        'name',
        'spoonacular_id',
        'diet_day_id',
        'image_url',
        'calories',
        'carbohydrates',
        'protein',
        'fat',
        'preparation_time_minutes',
        'order',
    ];
    public $timestamps = false;

    public function dietDay(): BelongsTo
    {
        return $this->belongsTo(DietDay::class);
    }

    public function recipe(): HasOne
    {
        return $this->hasOne(Recipe::class);
    }

    public function changeRequest() : HasOne {
        return $this->hasOne(DishChangeRequest::class);
    }
}
