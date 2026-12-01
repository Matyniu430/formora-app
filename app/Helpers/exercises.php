<?php

namespace App\Helpers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Models\Exercise;
use App\Models\ExerciseMuscleGroup;
use App\Models\ExerciseSecondaryMuscleGroup;
use App\Models\Type;
use App\Models\MuscleGroup;

class ExerciseHelpers
{
    protected $fileHelpers;

    public function __construct()
    {
        $this->fileHelpers = new FileHelpers();
    }

    public function matchesPattern(string $key): bool
    {
        $pattern = '/^(mistake-\d+-(?:bad|correct)(?:-technique)?-video-file-source|[a-zA-Z0-9_-]+-\d+-video-file-source)$/';
        return preg_match($pattern, $key) === 1;
    }
    public function getSearchBarExercises(Exercise $dbExercise, $trainingDayIndex, $order)
    {
        $exercise = [
            'id' => $dbExercise->id,
            'heading' => $dbExercise->name,
            'videoUrl' => $dbExercise->video_url,
            'primaryMuscles' => $dbExercise->primaryMuscleGroups->pluck('name')->toArray(),
            'secondaryMuscles' => $dbExercise->secondaryMuscleGroups->pluck('name')->toArray(),
            'isFullyFetched' => true
        ];
        $searchBarAddedExercise = [
            'exercise' => $exercise
        ];
        $indexedSearchBarAddedExercise = [
            'exercise' => $exercise,
            'dayIndex' => $trainingDayIndex,
            'index' => $order,
        ];
        return [$searchBarAddedExercise,$indexedSearchBarAddedExercise];
    }
    public function parseItemFile(string $key, string $basePath, string $ext): ?array
    {
        if (!$this->matchesPattern($key)) {
            return null;
        }
        $info = $this->extractItemInfo($key);
        $result = [
            'index' => $info['index'],
            'url' => Storage::url("$basePath/$key.$ext"),
        ];

        if (!is_null($info['type'])) {
            $result['type'] = $info['type'];
        }

        return $result;
    }

    public function extractItemInfo(string $key): ?array
    {
        if (preg_match('/^([a-zA-Z0-9_-]+)-(\d+)(?:-(bad|correct)-technique)?-video-file-source$/', $key, $m)) {
            return [
                'prefix' => $m[1],
                'index' => (int) $m[2],
                'type' => $m[3] ?? null,
            ];
        }
        return null;
    }

    public function upsertFiles(Request $request, $basePath)
    {
        $videoData = [];
        $exerciseVideoExt = '';
        foreach ($request->allFiles() as $key => $file) {
            $ext = $file->getClientOriginalExtension();
            if ($key === 'exercise-video-file') {
                $exerciseVideoExt = $ext;
            }
            Storage::disk('s3')->putFileAs($basePath, $file, "$key.$ext");
            $parsed = $this->parseItemFile($key, $basePath, $ext);
            if ($parsed) {
                $videoData[] = $parsed;
            }
        }
        $result = [
            'videoData' => $videoData
        ];
        if (!is_null($exerciseVideoExt)) {
            $result['exerciseVideoExt'] = $exerciseVideoExt;
        }
        return $result;
    }

    public function createExercise($obj)
    {
        $exercise = Exercise::create([
            'name' => $obj['name'],
            'video_url' => $obj['videoUrl'],
            'details' => $obj['details'],
            'order' => $obj['order'] ?? null
        ]);

        $type = Type::where('name', $obj['type'])->firstOrFail();
        $exercise->type()->attach($type->id);
        $muscleGroups = MuscleGroup::whereIn('name', array_merge($obj['primaryMuscles'], $validated['secondaryMuscles'] ?? []))->get()->keyBy('name');

        foreach ($obj['primaryMuscles'] as $name) {
            $exercise->primaryMuscleGroups()->attach($muscleGroups[$name]->id);
        }

        return $exercise;
    }

    public function storeExercise(Request $request, $validated)
    {
        $exerciseName = $validated['name'];
        $existingExercise = Exercise::where('name', $exerciseName)->first();

        if ($existingExercise) {
            return response()->json([
                'err' => "ćwiczenie " . $exerciseName . " już istnieje"
            ], 400);
        }

        if (!$request->hasFile(null)) {
            abort(400, 'Not enough files uploaded.');
        }
        $basePath = $this->fileHelpers->getBasePath('exercises', $exerciseName);
        $file = $request->file('exercise-video-file');
        $this->storeObjectFiles('/exercise-video-file/', $request->allFiles(), $basePath, null);
        $exerciseVideoExt = $file->getClientOriginalExtension();
        $exercise = $this->createExercise([
            'name' => $exerciseName,
            'details' => $validated['details'],
            'primaryMuscles' => $validated['primaryMuscles'],
            'type' => $validated['type'],
            'videoUrl' => Storage::url("$basePath" . "exercise-video-file.$exerciseVideoExt"),
        ]);

        return [
            'exercise' => $exercise
        ];
    }

    function storeObjectFiles($pattern, $files, $basePath, $type)
    {
        $filesUrls = [];
        foreach ($files as $key => $file) {
            if (preg_match($pattern, $key)) {
                $ext = $file->getClientOriginalExtension();
                $url = "$basePath$key.$ext";
                Storage::disk('s3')->putFileAs($basePath, $file, "$key.$ext");
                $filesUrls[$key] = Storage::url($url);
            }
        }
        if ($type === "mistakes") {
            $badTechniquePattern = '/^mistake-(\d+)-bad-technique-video-file-source/';
            $correctTechniquePattern = '/^mistake-(\d+)-correct-technique-video-file-source/';
            $badTechniqueVideoUrl = null;
            $correctTechniqueVideoUrl = null;
            foreach ($filesUrls as $key => $url) {
                if (preg_match($badTechniquePattern, $key, $matches)) {
                    $badTechniqueVideoUrl = $url;
                }
                if (preg_match($correctTechniquePattern, $key, $matches)) {
                    $correctTechniqueVideoUrl = $url;
                }
            }
            return [
                'urls' => $filesUrls,
                'badTechniqueVideoUrl' => $badTechniqueVideoUrl,
                'correctTechniqueVideoUrl' => $correctTechniqueVideoUrl
            ];
        } else {
            return [
                'urls' => $filesUrls,
            ];
        }
    }



    public function getInnerObjectsFilterFn()
    {
        return
            function ($input, $dbObject) {
                return $input['name'] === $dbObject['name'];
            };
    }

    public function getInnerObjects($inputs, $dbInnerObjects)
    {
        $objectsToAdd = [];
        $objectsToEdit = [];
        $objectsToDelete = [];
        $arrayHelpers = new ArrayHelpers();
        foreach ($inputs as $input) {
            $matched = $arrayHelpers->arrayFind($dbInnerObjects, function ($o) use ($input) {
                return $input['name'] === $o['name'];
            });

            if ($matched !== null) {
                $objectsToEdit[] = [
                    'dbObject' => $matched,
                    'objectInput' => $input
                ];
            } else {
                $objectsToAdd[] = $input;
            }
        }

        foreach ($dbInnerObjects as $dbInnerObject) {
            $existsInInput = $arrayHelpers->arrayFind($inputs, function ($i) use ($dbInnerObject) {
                return $dbInnerObject['name'] === $i['name'];
            });

            if ($existsInInput === null) {
                $objectsToDelete[] = $dbInnerObject;
            }
        }
        return [
            'objectsToEdit' => $objectsToEdit,
            'objectsToAdd' => $objectsToAdd,
            'objectsToDelete' => $objectsToDelete
        ];
    }

    function syncMuscleGroups($exercise, $allMuscles, $type, $input)
    {
        $existing = $exercise->{$type . 'MuscleGroups'}->pluck('name')->toArray();
        $modelClass = $type === 'primary' ? ExerciseMuscleGroup::class : ExerciseSecondaryMuscleGroup::class;

        foreach (array_diff($input, $existing) as $name) {
            if ($group = $allMuscles->firstWhere('name', $name)) {
                $modelClass::create([
                    'exercise_id' => $exercise->id,
                    'muscle_group_id' => $group->id,
                ]);
            }
        }

        foreach (array_diff($existing, $input) as $name) {
            if ($group = $allMuscles->firstWhere('name', $name)) {
                $modelClass::where([
                    'exercise_id' => $exercise->id,
                    'muscle_group_id' => $group->id,
                ])->delete();
            }
        }
    }
}
