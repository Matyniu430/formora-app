<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class CustomerQuestionnaire extends Model
{
    public $fillable = ['liked_foods', 'disliked_foods', 'daily_routine', 'body_weight_kg', 'cooking_level', 'preferred_meal_count','diet_goal', 'customer_id'];
    public $timestamps = false;

    public function intolerances(): HasMany
    {
        return $this->hasMany(CustomerQuestionnaireDietIntolerance::class,'questionnaire_id');
    }

    public function preferredDietType(): HasOne
    {
        return $this->hasOne(CustomerQuestionnaireDietType::class,'questionnaire_id');
    }

    public function preferredCuisines(): HasMany
    {
        return $this->hasMany(CustomerQuestionnaireDietCuisine::class,'questionnaire_id');
    }
}
