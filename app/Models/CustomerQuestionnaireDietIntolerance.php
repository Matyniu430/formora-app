<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerQuestionnaireDietIntolerance extends Model
{
    public $fillable = ['questionnaire_id', 'intolerance_id'];
    public $timestamps = false;
    public $table = 'customer_questionnaire_diet_intolerance';
    
    public function questionnaire(): BelongsTo
    {
        return $this->belongsTo(CustomerQuestionnaire::class);
    }

    public function intolerance(): BelongsTo
    {
        return $this->belongsTo(DietIntolerance::class);
    }
}
