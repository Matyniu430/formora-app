<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Exercise extends Model
{
    protected $table = 'exercises';
    protected $fillable = ['name', 'video_url', 'details', 'order'];
    public $timestamps = false;

    protected static function booted()
    {
        function deleteInnerObjects($objects)
        {
            foreach ($objects as $obj) {
                $obj->delete();
            }
        }

        static::deleting(function ($exercise) {
            if ($exercise->mistakes->isNotEmpty()) {
                $innerObjects = $exercise->mistakes;
                $this->deleteInnerObjects($innerObjects);
            } else {
                $innerObjects = $exercise->testExercises->pluck('exerciseTest')
                    ->merge($exercise->exerciseTests->pluck('testExercise'));

                foreach ($innerObjects as $obj) {
                    $children = $obj->testExercises->isNotEmpty()
                        ? $obj->testExercises
                        : $obj->exerciseTests;
                    if ($children->count() === 1) {
                        $obj->deleteQuietly();
                    }
                }
            }

            if ($exercise->video_url) {
                $path = parse_url($exercise->video_url, PHP_URL_PATH);
                $directory = dirname($path);
                $files = Storage::disk('s3')->allFiles($directory);
                Storage::disk('s3')->delete($files);
            }
        });
    }

    public function nervousLoad(): BelongsToMany
    {
        return $this->belongsToMany(NervousLoad::class);
    }

    public function primaryMuscleGroups(): BelongsToMany
    {
        return $this->belongsToMany(MuscleGroup::class);
    }

    public function secondaryMuscleGroups(): BelongsToMany
    {
        return $this->belongsToMany(MuscleGroup::class, "exercise_secondary_muscle_group", 'exercise_id', 'muscle_group_id');
    }

    public function mistakes(): BelongsToMany
    {
        return $this->belongsToMany(Mistake::class);
    }

    public function type(): BelongsToMany
    {
        return $this->belongsToMany(Type::class);
    }

    public function movementPattern(): BelongsToMany
    {
        return $this->belongsToMany(MovementPattern::class);
    }

    public function testExercises(): HasMany
    {
        return $this->hasMany(TestExercise::class, 'base_exercise_id');
    }

    public function exerciseTests(): HasMany
    {
        return $this->hasMany(ExerciseTest::class, 'base_exercise_id');
    }
}
