<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Training extends Model
{
    protected $fillable = ['day_id','workout_type','customer_id','microcycle_id'];
    public $timestamps = false;

    public function trainingDayExercises() : HasMany 
    {
        return $this->hasMany(TrainingDayExercise::class);
    }

    public function customer() : BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function microcycle() : BelongsTo
    {
        return $this->belongsTo(PeriodizationMesocycleMicrocycle::class,'id');
    }

}
