<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerSupplement extends Model
{
    protected $fillable = ['customer_id','supplement_id'];
    public $timestamps = false;

    public function supplement() : BelongsTo
    {
        return $this->BelongsTo(Supplement::class);
    }
    //
}
