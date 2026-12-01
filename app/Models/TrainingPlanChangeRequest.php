<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TrainingPlanChangeRequest extends Model
{
    public $fillable = ['reason','new_goal','new_type','customer_id'];
    public $timestamps = false;
    
    public function customer() : BelongsTo {      
        return $this->belongsTo(Customer::class);
    }
}
