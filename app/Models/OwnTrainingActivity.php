<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class OwnTrainingActivity extends Model
{
    protected $fillable = ['date','burned_calories','customer_id'];
    public $timestamps = false;

    public function customer() : BelongsTo {
        return $this->belongsTo(Customer::class);
    }

    public function exhaustedMuscleGroups() : HasMany {
        return $this->hasMany(ExhaustedMuscleGroup::class);
    }
}
