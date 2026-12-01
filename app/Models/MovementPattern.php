<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class MovementPattern extends Model
{
    protected $fillable = ['name'];
    public $timestamps = false;
    
    public function exercises() : BelongsToMany 
    {
        return $this->belongsToMany(Exercise::class);
    }
}
