<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Periodization extends Model
{   
    protected $fillable = ['type','duration','start_date','end_date','customer_id','has_muscle_imbalance'];
    public $timestamps = false;
    
    public function mesocycles() : HasMany 
    {
        return $this->hasMany(PeriodizationMesocycle::class);
    }

    public function customer() : BelongsTo 
    {
        return $this->belongsTo(Customer::class);
    }
}
