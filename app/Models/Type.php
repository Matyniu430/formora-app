<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Type extends Model
{
    protected $fillable = ['name'];
    public $timestamps = false;
    
    public function exercises() : HasMany
    {
        return $this->hasMany(Exercise::class);
    }
}
