<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerBodyAnalysis extends Model
{
    protected $fillable = ['customer_id','old_image_url','new_image_url','upload_date','analysis'];
    protected $table = 'customer_body_analysis';
    public $timestamps = false;
}
