<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PeriodizationMesocycleMicrocycle extends Model
{
    protected $fillable = ['periodization_id','periodization_mesocycle_id','order'];
    public $timestamps = false;

    public function mesocycle() : BelongsTo 
    {
        return $this->belongsTo(PeriodizationMesocycle::class);
    }

    public function trainings() : HasMany
    {
        return $this->hasMany(Training::class,'microcycle_id');
    }

     protected function casts(): array
    {
        return [
            'duration' => 'datetime'
        ];
    }
}
