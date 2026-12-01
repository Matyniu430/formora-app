<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerQuestionnaireDietType extends Model
{
    public $fillable = ['questionnaire_id', 'type_id'];
    public $timestamps = false;
    public $table = 'customer_questionnaire_diet_type';

    public function questionnaire(): BelongsTo
    {
        return $this->belongsTo(CustomerQuestionnaire::class);
    }

    public function type(): BelongsTo
    {
        return $this->belongsTo(DietType::class);
    }
}
