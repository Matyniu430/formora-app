<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DietDay extends Model
{
    protected $fillable = ['calories','meal_count','diet_id','day_id'];
    public $timestamps = false;

    public function meals() : HasMany {
        return $this->HasMany(DietDayMeal::class);
    }
}
