<?php

namespace App\Http\Controllers\Admin;

use App\Helpers\ArrayHelpers;
use App\Helpers\ErrorHelpers;
use App\Http\Controllers\Controller;
use App\Models\Exercise;
use App\Models\ExerciseMistake;
use App\Models\ExerciseMovementPattern;
use App\Models\ExerciseNervousLoad;
use App\Models\Mistake;
use App\Models\MovementPattern;
use App\Models\MuscleGroup;
use App\Models\NervousLoad;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Helpers\ExerciseHelpers;
use App\Helpers\FileHelpers;
use App\Helpers\ModelHelpers;
use App\Helpers\ObjectHelpers;
use App\Http\Requests\Admin\Exercises\ExerciseUpsertRequest;
use App\Models\ExerciseType;
use App\Models\Type;
use Illuminate\Http\JsonResponse;

class AdminExercisesController extends Controller
{
    protected $helpers;
    protected $exerciseHelpers;
    protected $arrayHelpers;
    protected $modelHelpers;
    protected $errorHelpers;
    protected $objectHelpers;
    protected $fileHelpers;

    public function __construct()
    {
        $this->exerciseHelpers = new ExerciseHelpers();
        $this->arrayHelpers = new ArrayHelpers();
        $this->modelHelpers = new ModelHelpers();
        $this->errorHelpers = new ErrorHelpers();
        $this->objectHelpers = new ObjectHelpers();
        $this->fileHelpers = new FileHelpers();
        $this->helpers = new class($this->exerciseHelpers,$this->fileHelpers) {
            private $exerciseHelpers;
            private $fileHelpers;

            public function __construct($exerciseHelpers,$fileHelpers)
            {
                $this->exerciseHelpers = $exerciseHelpers;
                $this->fileHelpers = $fileHelpers;
            }
            function getExercises($id = null)
            {
                $dbExercises = [];
                if ($id) {
                    $dbExercises[] = Exercise::where('id', $id)->first();
                } else $dbExercises = Exercise::with(['primaryMuscleGroups', 'secondaryMuscleGroups', 'mistakes', 'nervousLoad', 'type', 'movementPattern'])
                    ->whereHas('mistakes')
                    ->get();
                $clientExercises = [];
                foreach ($dbExercises as $dbExercise) {
                    $clientExerciseMistakes = [];
                    foreach ($dbExercise->mistakes as $mistake) {
                        $clientExerciseMistakes[] = [
                            'id' => $mistake->id,
                            'name' => $mistake->name,
                            'details' => $mistake->details,
                            'badTechniqueVideoFileSource' => $mistake->bad_technique_video_url,
                            'correctTechniqueVideoFileSource' => $mistake->correct_technique_video_url,
                            'dbIndex' => $mistake->order
                        ];
                    }
                    $clientExercises[] = [
                        'id' => $dbExercise->id,
                        'name' => $dbExercise->name,
                        'videoFileSource' => $dbExercise->video_url,
                        'details' => $dbExercise->details,
                        'type' => $dbExercise->type[0]->name,
                        'primaryMuscles' => $dbExercise->primaryMuscleGroups->pluck('name')->toArray(),
                        'secondaryMuscles' => $dbExercise->secondaryMuscleGroups->pluck('name')->toArray(),
                        'movementPattern' => $dbExercise->movementPattern[0]->name,
                        'nervousLoad' => $dbExercise->nervousLoad[0]->name,
                        'mistakes' => $clientExerciseMistakes
                    ];
                }
                return $clientExercises;
            }

            function createAndAttachMistakes(
                array $mistakesInput,
                array $files,
                Model $exercise,
            ) {
                foreach ($mistakesInput as $mistakeItem) {
                    $existingMistake = Mistake::where('name', $mistakeItem['name'])->first();
                    if ($existingMistake) {
                        return response()->json([
                            'err' => 'błąd ' . $mistakeItem['name'] . ' już istnieje'
                        ], 400);
                    }
                    $index = $mistakeItem['index'];
                    $pattern = '/^mistake-' . $index . '-(bad|correct)-technique-video-file-source$/';
                    $basePath = $this->fileHelpers->getBasePath('exercises',$exercise->name);
                    $data = $this->exerciseHelpers->storeObjectFiles($pattern, $files, $basePath, 'mistakes');
                    $badTechniqueVideoUrl = $data['badTechniqueVideoUrl'];
                    $correctTechniqueVideoUrl = $data['correctTechniqueVideoUrl'];
                    $mistake = Mistake::create([
                        'name' => $mistakeItem['name'],
                        'details' => $mistakeItem['details'],
                        'bad_technique_video_url' => $badTechniqueVideoUrl,
                        'correct_technique_video_url' => $correctTechniqueVideoUrl,
                        'order' => $mistakeItem['index']
                    ]);
                    $exercise->mistakes()->attach($mistake->id);
                }
            }
        };
    }
    public function index()
    {
        $helpers = $this->helpers;
        $clientExercises = $helpers->getExercises();

        return Inertia::render('admin/exercises', [
            'initialExercises' => $clientExercises
        ]);
    }

    public function get(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|numeric'
        ]);
        $exercise = Exercise::find($validated['id']);
        $exercise->load(['primaryMuscleGroups', 'secondaryMuscleGroups']);
        $clientExercise = [
            'primaryMuscles' => $exercise->primaryMuscleGroups->pluck('name')->toArray(),
            'secondaryMuscles' => $exercise->secondaryMuscleGroups->pluck('name')->toArray(),
            'videoUrl' => $exercise->video_url,
            'id' => $exercise->id,
            'heading' => $exercise->name
        ];

        return response()->json([
            'exercise' => $clientExercise
        ], 200);
    }

    public function all(Request $request)
    {
        $validated = $request->validate([
            'limit' => 'numeric',
            'query' => 'nullable|string'
        ]);
        $limit = $validated['limit'];
        $query = $validated['query'];
        $exercises = null;
        function getResponseExercises($exercises)
        {
            $responseExercises = [];
            foreach ($exercises as $exercise) {
                $responseExercises[] = [
                    'heading' => $exercise->name,
                    'id' => $exercise->id
                ];
            }
            return $responseExercises;
        }
        if ($query) {
            $exercises = Exercise::whereDoesntHave('testExercises')->whereDoesntHave('exerciseTests')->where('name', $query)->limit($limit)->get();
        } else $exercises = Exercise::whereDoesntHave('testExercises')->whereDoesntHave('exerciseTests')->limit($limit)->get();

        return response([
            'items' => getResponseExercises($exercises)
        ], 200);
    }

    public function store(ExerciseUpsertRequest $request)
    {
        $validated = $request->validated();
        $data = $this->exerciseHelpers->storeExercise($request, $validated);
        if ($data instanceof JsonResponse) {
            return $data;
        }
        $exercise = $data['exercise'];
        $helpers = $this->helpers;
        $mistakesInput = json_decode($validated['mistakes'], true);
        $err = $helpers->createAndAttachMistakes($mistakesInput, $request->allFiles(), $exercise);
        if ($err instanceof JsonResponse) {
            return $err;
        }
        $muscleGroups = MuscleGroup::whereIn('name', array_merge($validated['primaryMuscles'], $validated['secondaryMuscles']))->get()->keyBy('name');
        foreach ($validated['secondaryMuscles'] as $name) {
            $exercise->secondaryMuscleGroups()->attach($muscleGroups[$name]->id);
        }
        $nervousLoad = NervousLoad::where('name', $validated['nervousLoad'])->firstOrFail();
        $exercise->nervousLoad()->attach($nervousLoad->id);

        $movementPattern = MovementPattern::where('name', $validated['movementPattern'])->firstOrFail();
        $exercise->movementPattern()->attach($movementPattern->id);
        $clientExercise = $helpers->getExercises($exercise->id)[0];
        return response($clientExercise, 201);
    }

    public function update(ExerciseUpsertRequest $request)
    {
        $validated = $request->validated();
        $exercise = Exercise::where('name', $validated['name'])
            ->with(['primaryMuscleGroups', 'secondaryMuscleGroups', 'mistakes', 'nervousLoad', 'type', 'movementPattern'])
            ->first();
        $exercise->details = $validated['details'];
        $helpers = $this->helpers;
        $exerciseHelpers = $this->exerciseHelpers;
        $objectHelpers = $this->objectHelpers;
        $modelHelpers = $this->modelHelpers;
        $errorHelpers = $this->errorHelpers;
        $fileHelpers = $this->fileHelpers;
        $mistakesInput = json_decode($validated['mistakes'], true);
        $exerciseMistakes = $exercise->mistakes->toArray();
        $filterFn = $exerciseHelpers->getInnerObjectsFilterFn();
        $result = $objectHelpers->getInnerObjects($mistakesInput, $exerciseMistakes, $filterFn);
        $mistakesToAdd = $result['objectsToAdd'];
        $mistakesToEdit = $result['objectsToEdit'];
        $mistakesToDelete = $result['objectsToDelete'];
        $basePath = $fileHelpers->getBasePath('exercises',$validated['name']);
        $exerciseVideoFilePattern = '/exercise-video-file/';
        $exerciseHelpers->storeObjectFiles($exerciseVideoFilePattern, $request->allFiles(), $basePath, null);

        foreach ($mistakesToAdd as $mistakeToAdd) {
            $index = $mistakeToAdd['index'];
            $mistakeName = $mistakeToAdd['name'];
            $existingMistake = Mistake::where('name', $mistakeName)->first();
            if ($existingMistake) {
                return $errorHelpers->throwError("błąd " . $mistakeName . " już istnieje");
            }
            $mistakesPattern = '/^mistake-' . $index . '-(bad|correct)-technique-video-file-source$/';
            $data = $exerciseHelpers->storeObjectFiles($mistakesPattern, $request->allFiles(), $basePath, 'mistakes');
            $filesUrls = $data['urls'];
            $badTechniqueVideoUrl = $data['badTechniqueVideoUrl'];
            $correctTechniqueVideoUrl = $data['correctTechniqueVideoUrl'];
            $newMistake = Mistake::create([
                'name' => $mistakeName,
                'details' => $mistakeToAdd['details'],
                'bad_technique_video_url' => $badTechniqueVideoUrl ?? null,
                'correct_technique_video_url' => $correctTechniqueVideoUrl ?? null,
                'order' => $mistakeToAdd['index']
            ]);

            ExerciseMistake::create([
                'mistake_id' => $newMistake->id,
                'exercise_id' => $exercise->id
            ]);
        }
        foreach ($mistakesToDelete as $mistakeToDelete) {
            ExerciseMistake::where('mistake_id', $mistakeToDelete['id'])->delete();
            $mistake = Mistake::find($mistakeToDelete['id']);
            $mistake->delete();
        }
        foreach ($mistakesToEdit as $mistakeToEdit) {
            $index = $mistakeToEdit['objectInput']['index'];
            $mistakesPattern = '/^mistake-' . $index . '-(bad|correct)-technique-video-file-source$/';
            $exerciseHelpers->storeObjectFiles($mistakesPattern, $request->allFiles(), $basePath, 'default-exercise');
            $dbMistake = Mistake::where('id', $mistakeToEdit['dbObject']['id'])->first();
            $mistakeInput = $mistakeToEdit['objectInput'];
            $dbMistake->name = $mistakeInput['name'];
            $dbMistake->details = $mistakeInput['details'];
            $index = $mistakeInput['index'];
            $dbMistake->save();
        }

        $modelHelpers->syncSingleRelation(
            $exercise->nervousLoad[0] ?? null,
            $validated['nervousLoad'],
            NervousLoad::class,
            ExerciseNervousLoad::class,
            'nervous_load_id',
            $exercise->id
        );

        $modelHelpers->syncSingleRelation(
            $exercise->type[0] ?? null,
            $validated['type'],
            Type::class,
            ExerciseType::class,
            'type_id',
            $exercise->id
        );

        $modelHelpers->syncSingleRelation(
            $exercise->movementPattern[0] ?? null,
            $validated['movementPattern'],
            MovementPattern::class,
            ExerciseMovementPattern::class,
            'movement_pattern_id',
            $exercise->id
        );

        $allMuscleGroups = MuscleGroup::all();
        $exerciseHelpers->syncMuscleGroups($exercise, $allMuscleGroups, 'primary', $validated['primaryMuscles']);
        $exerciseHelpers->syncMuscleGroups($exercise, $allMuscleGroups, 'secondary', $validated['secondaryMuscles']);
        $exercise->save();
        $clientExercise = $helpers->getExercises($exercise->id)[0];
        return response($clientExercise, 200);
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
