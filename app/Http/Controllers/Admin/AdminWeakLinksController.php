<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use App\Helpers\ExerciseHelpers;
use App\Models\Exercise;
use App\Models\ExerciseTest;
use App\Models\TestExercise;
use App\Helpers\ArrayHelpers;
use App\Helpers\ErrorHelpers;
use App\Helpers\FileHelpers;
use App\Helpers\ModelHelpers;
use App\Helpers\ObjectHelpers;
use App\Http\Requests\Admin\WeakLinks\WeakLinkUpsertRequest;
use App\Models\ExerciseType;
use App\Models\MuscleGroup;
use App\Models\Type;
use Illuminate\Http\JsonResponse;

class AdminWeakLinksController extends Controller
{
    protected $exerciseHelpers;
    protected $helpers;
    protected $arrayHelpers;
    protected $modelHelpers;
    protected $objectHelpers;
    protected $errorHelpers;
    protected $fileHelpers;

    public function __construct()
    {
        $this->arrayHelpers = new ArrayHelpers();
        $this->modelHelpers = new ModelHelpers();
        $this->objectHelpers = new ObjectHelpers();
        $this->errorHelpers = new ErrorHelpers();
        $this->fileHelpers = new FileHelpers();
        $this->exerciseHelpers = new ExerciseHelpers();
        $this->helpers = new class($this->errorHelpers) {
            private $errorHelpers;
            public function __construct($errorHelpers)
            {
                $this->errorHelpers = $errorHelpers;
            }
            function getInnerExercisesModel($innerExercisesType)
            {
                if ($innerExercisesType === "exercise-test") {
                    return TestExercise::class;
                } else if ($innerExercisesType === "test-exercise") {
                    return ExerciseTest::class;
                }
            }
            function getInnerExercisesData($exercise)
            {
                $exercisesType = null;
                $innerExercises = null;
                if (count($exercise->testExercises) > 0) {
                    $exercisesType = "exercise-test";
                    $innerExercises = $exercise->testExercises->pluck('exerciseTest');
                } else if (count($exercise->exerciseTests) > 0) {
                    $exercisesType = 'test-exercise';
                    $innerExercises = $exercise->exerciseTests->pluck('testExercise');
                }

                return [
                    'innerExercises' => $innerExercises,
                    'type' => $exercisesType
                ];
            }
            function storeInnerExercises($innerExercises, $files, $basePath, $helpers, $innerExercisesType, $exerciseId, $modelClass)
            {
                $errorHelpers = $this->errorHelpers;
                foreach ($innerExercises as $innerExercise) {
                    $innerExerciseName = $innerExercise['name'];
                    $existingExercise = Exercise::where('name', $innerExerciseName)->first();
                    if (!$existingExercise) {
                        $index = $innerExercise['index'];
                        $innerExercisePattern = '/^(test-exercise|exercise-test)-' . "$index" . '-video-file-source$/';
                        $data = $helpers->storeObjectFiles($innerExercisePattern, $files, $basePath, $innerExercisesType);
                        $videoUrl = null;
                        foreach ($data['urls'] as $url) {
                            $videoUrl = $url;
                        }
                        $innerExercise = $helpers->createExercise([
                            'name' => $innerExercise['name'],
                            'details' => $innerExercise['details'],
                            'primaryMuscles' => $innerExercise['primaryMuscles'],
                            'type' => $innerExercise['type'],
                            'videoUrl' => $videoUrl,
                            'order' => $index
                        ]);
                        $modelClass::create([
                            'base_exercise_id' => $exerciseId,
                            'exercise_id' => $innerExercise->id
                        ]);
                        $reversedRelation = [
                            'base_exercise_id' => $innerExercise->id,
                            'exercise_id' => $exerciseId
                        ];
                        if ($innerExercisesType === "test-exercise") {
                            TestExercise::create($reversedRelation);
                        } else {
                            ExerciseTest::create($reversedRelation);
                        }
                    }
                }
            }
            function getExercises($id = null)
            {
                $dbExercises = [];
                if ($id) {
                    $dbExercises[] = Exercise::where('id', $id)->first();
                } else $dbExercises = Exercise::with([
                    'type',
                    'primaryMuscleGroups',
                    'exerciseTests.baseExercise.type',
                    'exerciseTests.baseExercise.primaryMuscleGroups',
                    'testExercises.baseExercise.type',
                    'testExercises.baseExercise.primaryMuscleGroups',
                ])
                    ->where(function ($query) {
                        $query->whereHas('exerciseTests', function ($q) {
                            $q->whereColumn('exercise_test.base_exercise_id', 'exercises.id');
                        })
                            ->orWhereHas('testExercises', function ($q) {
                                $q->whereColumn('test_exercise.base_exercise_id', 'exercises.id');
                            });
                    })
                    ->get();
                $clientExercises = [];
                foreach ($dbExercises as $dbExercise) {
                    $innerExercisesData = $this->getInnerExercisesData($dbExercise);
                    $dbInnerExercises = $innerExercisesData['innerExercises'];
                    $innerExercises = [];
                    $innerExerciseType = $innerExercisesData['type'];
                    foreach ($dbInnerExercises as $dbInnerExercise) {
                        $innerExercises[] = [
                            'id' => $dbInnerExercise->id,
                            'name' => $dbInnerExercise->name,
                            'videoFileSource' => $dbInnerExercise->video_url,
                            'details' => $dbInnerExercise->details,
                            'type' => $dbInnerExercise->type[0]->name,
                            'primaryMuscles' => $dbInnerExercise->primaryMuscleGroups->pluck('name')->toArray(),
                            'order' => $dbInnerExercise->order
                        ];
                    }
                    $clientExercises[] = [
                        'id' => $dbExercise->id,
                        'name' => $dbExercise->name,
                        'videoFileSource' => $dbExercise->video_url,
                        'details' => $dbExercise->details,
                        'type' => $dbExercise->type[0]->name,
                        'primaryMuscles' => $dbExercise->primaryMuscleGroups->pluck('name')->toArray(),
                        'modalType' => $innerExerciseType,
                        'innerExercises' => $innerExercises
                    ];
                }
                return $clientExercises;
            }
        };
    }

    public function index()
    {
        $clientExercises = $this->helpers->getExercises();
        return Inertia::render('admin/weak-links', [
            'initialExercises' => $clientExercises
        ]);
    }

    public function store(WeakLinkUpsertRequest $request)
    {
        $validated = $request->validated();
        $exerciseHelpers = $this->exerciseHelpers;
        $fileHelpers = $this->fileHelpers;
        $helpers = $this->helpers;
        $data = $exerciseHelpers->storeExercise($request, $validated);
        if ($data instanceof JsonResponse) {
            return $data;
        }
        $exercise = $data['exercise'];
        $innerExercises = null;
        $innerExercisesType = null;
        if (isset($validated['exercises'])) {
            $innerExercises = json_decode($validated['exercises'], true);
            $innerExercisesType = "test-exercise";
        }
        if (isset($validated['tests'])) {
            $innerExercises = json_decode($validated['tests'], true);
            $innerExercisesType = "exercise-test";
        }
        $basePath = $fileHelpers->getBasePath('exercises', $exercise->name);
        $modelClass = $helpers->getInnerExercisesModel($innerExercisesType);
        $err = $helpers->storeInnerExercises($innerExercises, $request->allFiles(), $basePath, $exerciseHelpers, $innerExercisesType, $exercise->id, $modelClass);
        if ($err instanceof JsonResponse) {
            return $err;
        }
        $clientExercises = $helpers->getExercises();
        return response()->json($clientExercises,201);
    }

    public function update(WeakLinkUpsertRequest $request)
    {
        $validated = $request->validated();

        $exercise = Exercise::where('name', $validated['name'])
            ->with([
                'type',
                'primaryMuscleGroups',
                'exerciseTests.baseExercise.type',
                'exerciseTests.baseExercise.primaryMuscleGroups',
                'testExercises.baseExercise.type',
                'testExercises.baseExercise.primaryMuscleGroups'
            ])
            ->where(function ($query) {
                $query->whereHas('exerciseTests')
                    ->orWhereHas('testExercises');
            })
            ->first();
        $exercise->details = $validated['details'];
        $allMuscleGroups = MuscleGroup::all();
        $helpers = $this->helpers;
        $exerciseHelpers = $this->exerciseHelpers;
        $objectHelpers = $this->objectHelpers;
        $modelHelpers = $this->modelHelpers;
        $fileHelpers = $this->fileHelpers;
        $innerExercisesData = $helpers->getInnerExercisesData($exercise);
        $innerExercisesInput = json_decode(isset($validated['tests']) ? $validated['tests'] : $validated['exercises'], true);
        $dbInnerExercises = $innerExercisesData['innerExercises'];
        $innerExercisesType = $innerExercisesData['type'];
        $filterFn = $exerciseHelpers->getInnerObjectsFilterFn();
     
        $result = $objectHelpers->getInnerObjects($innerExercisesInput, $dbInnerExercises, $filterFn);
        $innerExercisesToAdd = $result['objectsToAdd'];
        $innerExercisesToDelete = $result['objectsToDelete'];
        $innerExercisesToEdit = $result['objectsToEdit'];
        $basePath = $fileHelpers->getBasePath('exercises', $exercise->name);
        $modelClass = $helpers->getInnerExercisesModel($innerExercisesType);
        $err = $helpers->storeInnerExercises($innerExercisesToAdd, $request->allFiles(), $basePath, $exerciseHelpers, $innerExercisesType, $exercise->id, $modelClass);
        if ($err instanceof JsonResponse) {
            return $err;
        }
        foreach ($innerExercisesToDelete as $innerExerciseToDelete) {
            $id = $innerExerciseToDelete['id'];
            $exerciseToDelete = Exercise::find($id);
            $exerciseToDelete->deleteQuietly();
        }
        foreach ($innerExercisesToEdit as $innerExerciseToEdit) {
            $index = $innerExerciseToEdit['objectInput']['index'];
            $primaryMuscles = $innerExerciseToEdit['objectInput']['primaryMuscles'];
            $mistakesPattern = '/^(test-exercise|exercise-test)-' . "$index" . '-video-file-source$/';
            $exerciseHelpers->storeObjectFiles($mistakesPattern, $request->allFiles(), $basePath, 'default-exercise');
            $dbExercise = Exercise::where('id', $innerExerciseToEdit['dbObject']['id'])->first();
            $exerciseHelpers->syncMuscleGroups($dbExercise, $allMuscleGroups, 'primary', $primaryMuscles);
            $modelHelpers->syncSingleRelation(
                $dbExercise->type[0] ?? null,
                $innerExerciseToEdit['objectInput']['type'],
                Type::class,
                ExerciseType::class,
                'type_id',
                $dbExercise->id
            );
            $innerExerciseInput = $innerExerciseToEdit['objectInput'];
            $dbExercise->name = $innerExerciseInput['name'];
            $dbExercise->details = $innerExerciseInput['details'];
            $index = $innerExerciseInput['index'];
            $dbExercise->save();
        }

        $exerciseHelpers->syncMuscleGroups($exercise, $allMuscleGroups, 'primary', $validated['primaryMuscles']);

        $modelHelpers->syncSingleRelation(
            $exercise->type[0] ?? null,
            $validated['type'],
            Type::class,
            ExerciseType::class,
            'type_id',
            $exercise->id
        );
        $exercise->save();
        $clientExercises = $helpers->getExercises();
        return response()->json($clientExercises,200);
    }

    public function destroy(Exercise $exercise)
    {
        if ($exercise) {
            $exercise->delete();
            return response(null, 200);
        }
        return response(null, 404);
    }
}
