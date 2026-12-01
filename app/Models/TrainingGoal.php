<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TrainingGoal extends Model
{
    protected $fillable = ['goal','customer_id'];
    public $timestamps = false;
    
    public function customer() : BelongsTo {
        return $this->belongsTo(Customer::class);
    }
}
