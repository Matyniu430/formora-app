<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExhaustedMuscleGroup extends Model
{
    protected $fillable = ['own_training_activity_id','muscle_group_id'];
    public $table = 'own_training_activity_exhausted_muscle_group';
    public $timestamps = false;
    
    public function muscleGroup() : BelongsTo {
        return $this->belongsTo(MuscleGroup::class,'muscle_group_id');
    }
}
