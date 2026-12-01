<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class RecipeIngredient extends Model
{
    protected $fillable = ['recipe_id','name','required_amount'];
    public $timestamps = false;
    
}
