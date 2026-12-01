<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Recipe extends Model
{
    protected $fillable = ['instructions','diet_day_meal_id'];
    public $timestamps = false;

    public function ingredients() : HasMany
    {
        return $this->hasMany(RecipeIngredient::class);
    }

    public function dietDayMeal() : BelongsTo
    {
        return $this->belongsTo(DietDayMeal::class);
    }
}
