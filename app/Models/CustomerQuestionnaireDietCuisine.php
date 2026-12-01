<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerQuestionnaireDietCuisine extends Model
{
    public $fillable = ['questionnaire_id', 'cuisine_id'];
    public $timestamps = false;
    public $table = 'customer_questionnaire_diet_cuisine';

    public function questionnaire(): BelongsTo
    {
        return $this->belongsTo(CustomerQuestionnaire::class);
    }

    public function cuisine(): BelongsTo
    {
        return $this->belongsTo(DietCuisine::class);
    }
}
