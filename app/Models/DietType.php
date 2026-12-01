<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DietType extends Model
{
    public $fillable = ['spoonacular_name'];
    public $timestamps = false;
}
