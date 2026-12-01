<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Mistake extends Model
{
    protected $fillable = ['name', 'details', 'bad_technique_video_url', 'correct_technique_video_url','order'];
    public $timestamps = false;

    protected static function booted()
    {
        static::deleting(function ($mistake) {
            $bad_technique_video_url_path = parse_url($mistake->bad_technique_video_url, PHP_URL_PATH);
            $correct_technique_video_url_path = parse_url($mistake->correct_technique_video_url, PHP_URL_PATH);
            Storage::disk('s3')->delete($bad_technique_video_url_path);
            Storage::disk('s3')->delete($correct_technique_video_url_path);
        });
    }

    public function exercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class);
    }
}
