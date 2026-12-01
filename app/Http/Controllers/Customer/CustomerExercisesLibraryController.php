<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Exercise;
use Inertia\Inertia;

class CustomerExercisesLibraryController extends Controller
{
    public function index()
    {
        $exercises = Exercise::with([
            'nervousLoad',
            'primaryMuscleGroups',
            'secondaryMuscleGroups',
            'mistakes',
            'movementPattern'
        ])
            ->whereDoesntHave('testExercises')
            ->whereDoesntHave('exerciseTests')
            ->get();
        $clientExerciseLibraryExercises = [];
        foreach ($exercises as $exercise) {
            $clientExerciseLibraryExercises[] = [
                'name' => $exercise->name,
                'primaryMuscles' => $exercise->primaryMuscleGroups->pluck('name')->toArray(),
                'movementPattern' => $exercise->movementPattern->pluck('name')->toArray()[0],
                'videoUrl' => $exercise->video_url,
                'mistakes' => $exercise->mistakes->toArray(),
                'nervousLoad' => $exercise->nervousLoad->pluck('name')->toArray()[0],
                'secondaryMuscles' => $exercise->secondaryMuscleGroups->pluck('name')->toArray(),
                'type' => $exercise->type->pluck('name')->toArray()[0],
                'link' => $exercise->video_url
            ];
        }

        return Inertia::render('customer/exercise-library', [
            'initialExercises' => $clientExerciseLibraryExercises
        ]);
    }
}
