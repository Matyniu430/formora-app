<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PeriodizationMesocycle extends Model
{
    protected $fillable = ['periodization_id','mesocycle_id','duration_weeks','duration_days','order'];
    public $timestamps = false;
    
    public function periodization(): BelongsTo
    {
        return $this->belongsTo(Periodization::class);
    }

    public function microcycles(): HasMany
    {
        return $this->hasMany(PeriodizationMesocycleMicrocycle::class);
    }

    public function dbMesocycle(): BelongsTo
    {
        return $this->belongsTo(Mesocycle::class,'mesocycle_id','id');
    }

}
