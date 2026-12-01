<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Customer extends Model
{
    protected $fillable = ['user_id','date_of_birth', 'email', 'height_cm', 'weight_kg', 'chest_cm', 'arm_cm', 'waist_cm', 'hips_cm', 'thigh_cm','body_fat_percentage', 'questionnaire','measurements_updated_at'];
    public $timestamps = false;

    public function trainings() : HasMany
    {
        return $this->hasMany(Training::class);
    }

    public function questionnaire() : HasOne {
        return $this->hasOne(CustomerQuestionnaire::class);
    }

    public function trainingGoal() : HasOne

    {
        return $this->hasOne(TrainingGoal::class);
    }

    public function ownTrainingActivities() : HasMany {
        return $this->hasMany(OwnTrainingActivity::class);
    }

    public function diet() : HasOne 
    {
        return $this->hasOne(Diet::class);
    }

    public function supplements() : HasMany {
        return $this->hasMany(CustomerSupplement::class);
    }

    public function periodization() : HasOne
    {
        return $this->hasOne(Periodization::class);
    }

    public function user() : BelongsTo {
        return $this->belongsTo(User::class);
    }

    public function bodyAnalysis() : HasOne
    {
        return $this->hasOne(CustomerBodyAnalysis::class);
    }

    public function measurementsAnalysis() : HasOne
    {
        return $this->hasOne(CustomerMeasurementsAnalysis::class);
    }

    public function trainingPlanChangeRequest() : HasOne 
    {
        return $this->hasOne(TrainingPlanChangeRequest::class);
    }

    public function dietChangeRequest() : HasOne {
        return $this->hasOne(DietChangeRequest::class);
    }
}
