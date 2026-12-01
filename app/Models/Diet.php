<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Diet extends Model
{
    protected $fillable = ['calories','meals_count','customer_id','goal','type','hydration_litres','protein_g'];
    public $timestamps = false;
    
    public function customer() : BelongsTo 
    {
        return $this->belongsTo(Customer::class);
    }

    public function dietDays() : HasMany
    {
        return $this->hasMany(DietDay::class);
    }

    public function ownDayMeals() : HasMany 
    {
        return $this->hasMany(OwnDietDayMeal::class,'customer_id');
    }
}
