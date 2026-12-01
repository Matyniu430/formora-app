<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Exercise;
use Inertia\Inertia;

class CustomerWeakLinksController extends Controller
{
    protected $helpers;

    public function __construct()
    {
        $this->helpers = new class {
            function getBaseExercises($arr, string $relation, string $nestedRelation, string $nestedKey)
            {
                return $arr->map(function ($item) use ($relation, $nestedRelation, $nestedKey) {
                    $nested = $item->$relation->pluck($nestedRelation)->map(function ($exercise) {
                        return $exercise->id;
                    })->toArray();

                    return [
                        'id' => $item->id,
                        'name'            => $item->name,
                        'primaryMuscles'  => $item->primaryMuscleGroups->pluck('name')->toArray(),
                        'type'            => optional($item->type->first())->name,
                        'details'         => $item->details,
                        'videoUrl'        => $item->video_url,
                        $nestedKey        => $nested,
                    ];
                })->toArray();
            }
        };
    }

    public function index()
    {
        $helpers = $this->helpers;
        $exerciseTests = Exercise::with('exerciseTests.testExercise')
            ->whereHas('exerciseTests')
            ->get();
        $testExercises = Exercise::with('testExercises.exerciseTest')
            ->whereHas('testExercises')
            ->get();
        $clientExerciseTests = $helpers->getBaseExercises($exerciseTests, 'exerciseTests', 'testExercise', 'exerciseIds');
        $clientTestExercises = $helpers->getBaseExercises($testExercises, 'testExercises', 'exerciseTest', 'testIds');
        return Inertia::render('customer/weak-links',[
            'initialTestExercises' => $clientTestExercises,
            'initialExerciseTests' => $clientExerciseTests,
        ]);
    }
}
