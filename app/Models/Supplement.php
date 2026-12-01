<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Supplement extends Model
{
    protected $fillable = ['name', 'image_url', 'effects', 'apply_time', 'dosage','how_to_use'];
    public $timestamps = false;

    public function customers(): HasMany
    {
        return $this->HasMany(Customer::class);
    }
}
