<?php

namespace App\Helpers;

use App\Models\DayOfWeek;
use App\Models\Exercise;
use App\Models\OwnTrainingActivity;
use App\Models\Training;
use App\Models\TrainingDayExercise;
use App\Models\TrainingGoal;
use Carbon\Carbon;
use Illuminate\Support\Arr;

class TrainingHelpers
{
    protected $exerciseHelpers;
    protected $arrayHelpers;

    public function __construct()
    {
        $this->exerciseHelpers = new ExerciseHelpers();
        $this->arrayHelpers = new ArrayHelpers();
    }

    function getTrainingType($types, $dayIndex)
    {
        return array_values(array_filter($types, function ($t) use ($dayIndex) {
            if ($t['dayIndex'] === $dayIndex) return true;
            return false;
        }));
    }

    function getOwnActivityMessage($customerId)
    {
        $ownTrainingActivities = OwnTrainingActivity::with('exhaustedMuscleGroups.muscleGroup')->where('customer_id', $customerId)->where('date', Carbon::today()->format('Y-m-d'))->get();
        $blockedMuscleGroupsToTrain = [];
        foreach ($ownTrainingActivities as $ownTrainingActivity) {
            $exhaustedMuscleGroups = $ownTrainingActivity->exhaustedMuscleGroups;
            foreach ($exhaustedMuscleGroups as $exMuscleGroup) {
                $muscleGroup = $exMuscleGroup->muscleGroup;
                $blockedMuscleGroupsToTrain[] = [$muscleGroup->name];
            }
        }
        $exhaustedMuscleGroups = [];
        if (count($blockedMuscleGroupsToTrain) > 0) {
            $exhaustedMuscleGroups = array_unique(Arr::flatten($blockedMuscleGroupsToTrain));
            $msg = 'w dzisiejszym dniu (oraz dopóki będziesz odczuwał dyskomfort) nie wykonuj ćwiczeń dla poniższych mięśni: <br/> <br/> <ul> ';
            foreach ($exhaustedMuscleGroups as $muscleGroup) {
                $msg = $msg . "<li>$muscleGroup</li>";
            }
            $msg = $msg . '</ul>';
            return $msg;
        } else {
            return null;
        }
    }

    function getTrainingsData($trainings)
    {
        $trainingFrequency = null;
        $weekAmountOfTrainings = count($trainings);
        $daysOfWeek = DayOfWeek::all();
        $blockedDaysIndexes = [0, 1, 2, 3, 4, 5, 6];
        $searchBarAddedExercisesArr = [];
        $indexedSearchBarAddedExercisesArr = [];
        $trainingDaysIndexes = [];
        $dayExercisesAmountArr = [];
        $dayTrainingExercisesArr = [];
        $dayTrainingTypes = [];
        $getDayIndex = function ($day_id) use ($daysOfWeek) {
            return array_values($daysOfWeek->where('id', $day_id)->toArray())[0]['index'];
        };
        if (count($trainings) > 1) {
            $firstTrainingDayIndex = $getDayIndex($trainings[0]->day_id);
            $secondTrainingDayIndex = $getDayIndex($trainings[1]->day_id);
            $trainingFrequency = $secondTrainingDayIndex - $firstTrainingDayIndex;
        } else $trainingFrequency = 1;
        foreach ($trainings as $training) {
            $trainingDayIndex = array_values($daysOfWeek->where('id', '=', $training->day_id)->toArray())[0]['index'];
            $trainingDaysIndexes[] = $trainingDayIndex;
            $dayTrainingTypes[] = [
                'dayIndex' => $trainingDayIndex,
                'value' => $training->workout_type
            ];
            $blockedDaysIndexes = array_values(array_filter($blockedDaysIndexes, function ($i) use ($trainingDayIndex) {
                if ($i !== $trainingDayIndex) return true;
            }));

            $trainingDayExercises = $training->trainingDayExercises;
            $dayExercisesAmountArr[] = [
                'dayIndex' => $trainingDayIndex,
                'value' => count($trainingDayExercises)
            ];
            foreach ($trainingDayExercises as $trainingDayExercise) {
                $order = $trainingDayExercise->order;
                $dayTrainingExercisesArr[] = [
                    'dayIndex' => $trainingDayIndex,
                    'index' => $order,
                    'exercise' => [
                        'id' => $trainingDayExercise->id,
                        'rpe' => $trainingDayExercise->rpe_scale,
                        'reps' => $trainingDayExercise->reps_count,
                        'sets' => $trainingDayExercise->sets_count,
                        'breakLength' => $trainingDayExercise->break_length_seconds
                    ]
                ];
                $dbExercise = Exercise::where('id', $trainingDayExercise->exercise_id)->first();
                [$searchBarAddedExercise, $indexedSearchBarAddedExercise] = $this->exerciseHelpers->getSearchBarExercises($dbExercise, $trainingDayIndex, $order);
                $searchBarAddedExercisesArr[] = $searchBarAddedExercise;
                $indexedSearchBarAddedExercisesArr[] = $indexedSearchBarAddedExercise;
            }
        }
        $trainingsData = [
            'trainingFrequency' => $trainingFrequency,
            'weekAmountOfTrainings' => $weekAmountOfTrainings,
            'dayExercisesAmountArr' => $dayExercisesAmountArr,
            'dayTrainingExercisesArr' => $dayTrainingExercisesArr,
            'blockedDaysIndexes' => $blockedDaysIndexes,
            'trainingDaysIndexes' => $trainingDaysIndexes,
            'searchBarAddedExercises' => $searchBarAddedExercisesArr,
            'indexedSearchBarAddedExercises' => $indexedSearchBarAddedExercisesArr,
            'dayTrainingTypes' => $dayTrainingTypes
        ];
        return $trainingsData;
    }

    function upsertTrainingGoal($customerId, $goal)
    {
        $trainingGoal = TrainingGoal::where('customer_id', $customerId)->first();
        if (isset($trainingGoal)) {
            $trainingGoal->goal = $goal;
            $trainingGoal->save();
        } else {
            TrainingGoal::create([
                'customer_id' => $customerId,
                'goal' => $goal
            ]);
        }
    }

    function store($trainingTypes, $exercises, $daysIndexes, $customerId, $trainingGoal = null, $periodizationMicrocycleId = null)
    {
        $dayTrainingExercisesAmountArr = [];
        $dayTrainingExercisesArr = [];
        $searchBarAddedExercisesArr = [];
        $indexedSearchBarAddedExercisesArr = [];
        $dayTrainingTypes = [];
        $exerciseHelpers = $this->exerciseHelpers;
        $arrayHelpers = $this->arrayHelpers;
        $training = null;
        if ($trainingGoal) {
            $this->upsertTrainingGoal($customerId, $trainingGoal);
        }
        foreach ($daysIndexes as $dayIndex) {
            $dayExercises = array_filter($exercises, function ($e) use ($dayIndex) {
                return $e['dayIndex'] === $dayIndex;
            });
            $dayTrainingExercisesAmountArr[] = [
                'dayIndex' => $dayIndex,
                'value' => count($dayExercises)
            ];
            $trainingType = array_values(array_filter($trainingTypes, function ($t) use ($dayIndex) {
                return $dayIndex === $t['dayIndex'];
            }));

            $dayOfWeek = DayOfWeek::where('index', $dayIndex)->first();
            $training = Training::create([
                'day_id' => $dayOfWeek->id,
                'workout_type' => $trainingType[0]['name'],
                'microcycle_id' => $periodizationMicrocycleId !== null ? $periodizationMicrocycleId : null,
                'customer_id' => $customerId
            ]);
            foreach ($dayExercises as $dayExercise) {
                $innerExercise = $dayExercise['exercise'];
                $rpeScale = $innerExercise['rpe'];
                $repsCount = $innerExercise['reps'];
                $setsCount = $innerExercise['sets'];
                $breakLength = $innerExercise['breakLength'];
                $index = $dayExercise['index'];
                TrainingDayExercise::create([
                    'order' => $index,
                    'exercise_id' => $innerExercise['id'],
                    'training_id' => $training->id,
                    'break_length_seconds' => $breakLength,
                    'rpe_scale' => $rpeScale,
                    'reps_count' => $repsCount,
                    'sets_count' => $setsCount,
                ]);
                if ($periodizationMicrocycleId === null) {
                    $order = $dayExercise['index'];
                    $dayTrainingExercisesArr[] = [
                        'dayIndex' => $dayExercise['dayIndex'],
                        'index' => $order,
                        'exercise' => [
                            'id' => $innerExercise['id'],
                            'breakLength' => $breakLength,
                            'rpe' => $rpeScale,
                            'sets' => $setsCount,
                            'reps' => $repsCount,
                        ]
                    ];
                    $dayTrainingTypes[] = [
                        'dayIndex' => $dayIndex,
                        'value' => $training->workout_type
                    ];
                    $dbExercise = Exercise::where('id', $innerExercise['id'])->first();
                    [$searchBarAddedExercise, $indexedSearchBarAddedExercise] = $exerciseHelpers->getSearchBarExercises($dbExercise, $dayIndex, $order);
                    $searchBarAddedExercisesArr[] = $searchBarAddedExercise;
                    $indexedSearchBarAddedExercisesArr[] = $indexedSearchBarAddedExercise;
                }
            }
        }
        if ($periodizationMicrocycleId === null) {
            $weekAmountOfTrainings = count($daysIndexes);
            $trainingFrequency = 7;
            if (count($daysIndexes) > 1) {
                $trainingFrequency = $daysIndexes[1] - $daysIndexes[0];
            } else $trainingFrequency = 1;
            $days = [0, 1, 2, 3, 4, 5, 6];

            $blockedDays = array_values(array_filter($days, function ($d) use ($daysIndexes, $arrayHelpers) {
                if ($arrayHelpers->arrayFind($daysIndexes, function ($i) use ($d) {
                    return $i === $d;
                }) === null) return true;
            }));
            $returnData = [
                'trainingFrequency' => $trainingFrequency,
                'weekAmountOfTrainings' => $weekAmountOfTrainings,
                'dayExercisesAmountArr' => $dayTrainingExercisesAmountArr,
                'blockedDaysIndexes' => $blockedDays,
                'trainingDaysIndexes' => $daysIndexes,
                'dayTrainingExercisesArr' => $dayTrainingExercisesArr,
                'searchBarAddedExercises' => $searchBarAddedExercisesArr,
                'indexedSearchBarAddedExercises' => $indexedSearchBarAddedExercisesArr,
                'dayTrainingTypes' => $dayTrainingTypes
            ];
            return $returnData;
        }
        return $training->id;
    }
}
