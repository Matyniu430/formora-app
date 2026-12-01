<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerMeasurementsAnalysis extends Model
{
    protected $fillable = ['customer_id','arm_analysis','chest_analysis','thigs_analysis'];
    protected $table = 'customer_measurements_analysis';
    public $timestamps = false;
}
