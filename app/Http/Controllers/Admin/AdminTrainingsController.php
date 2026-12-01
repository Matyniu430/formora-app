<?php

namespace App\Http\Controllers\Admin;

use App\Helpers\ArrayHelpers;
use App\Helpers\ExerciseHelpers;
use App\Helpers\TrainingHelpers;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Trainings\TrainingUpsertRequest;
use App\Models\Customer;
use App\Models\DayOfWeek;
use App\Models\Training;
use App\Models\TrainingDayExercise;
use App\Models\TrainingPlanChangeRequest;

class AdminTrainingsController extends Controller
{
    protected $helpers;
    protected $arrayHelpers;
    protected $exerciseHelpers;
    protected $trainingHelpers;

    public function __construct()
    {
        $this->arrayHelpers = new ArrayHelpers();
        $this->exerciseHelpers = new ExerciseHelpers();
        $this->trainingHelpers = new TrainingHelpers();

        $this->helpers = new class {
            function getDecodedData($validated)
            {
                $trainingTypes = json_decode($validated['trainingTypes'], true);
                $dayExercises = json_decode($validated['exercises'], true);
                $daysIndexes = json_decode($validated['daysIndexes'], true);
                $customerId = $validated['customerId'];
                return [$trainingTypes, $dayExercises, $daysIndexes, $customerId];
            }
            function getDayIndex($id)
            {
                $day = DayOfWeek::find($id);
                if ($day) {
                    return $day->index;
                }
            }
            function getCustomerTrainings($customerId)
            {
                $customerData = Customer::with('trainings.trainingDayExercises')->where('id', '=', $customerId)->first();
                $trainings = $customerData->trainings;
                return $trainings;
            }
        };
    }

    public function store(TrainingUpsertRequest $request)
    {
        $validated = $request->validated();
        $helpers = $this->helpers;
        [$trainingTypes, $exercises, $daysIndexes, $customerId] = $helpers->getDecodedData($validated);
        $training = $this->trainingHelpers->store($trainingTypes,$exercises,$daysIndexes,$customerId,$validated['trainingGoal']);

        return response([
            'customerId' => intval($customerId),
            'training' => $training
        ], 200);
    }

    public function update(TrainingUpsertRequest $request)
    {
        $validated = $request->validated();
        $helpers = $this->helpers;
        $trainingHelpers = $this->trainingHelpers;
        [$trainingTypes, $dayExercises, $daysIndexes, $customerId] = $helpers->getDecodedData($validated);
        $trainings = $helpers->getCustomerTrainings($customerId);
        $trainingsToEdit = [];
        $trainingDayIndexesToAdd = [];
        $daysOfWeek = DayOfWeek::all();
        $trainingHelpers->upsertTrainingGoal($customerId,$validated['trainingGoal']);
        foreach ($trainings as $training) {
            $trainingDayIndex = $helpers->getDayIndex($training['day_id']);
            if (!in_array($trainingDayIndex, $daysIndexes)) {
                $training->delete();
            } else {
                $trainingsToEdit[] = $training;
            }
        }

        foreach ($daysIndexes as $dayIndex) {
            $trainingsDayIds = $trainings->pluck('day_id')->toArray();
            $trainingDayIndexes = [];
            foreach($trainingsDayIds as $tDayId) {
                $trainingDayIndexes[] = $helpers->getDayIndex($tDayId);
            }
            if (!in_array($dayIndex,$trainingDayIndexes)) {
                $trainingDayIndexesToAdd[] = $dayIndex;
            }
        }
      
        foreach ($trainingDayIndexesToAdd as $trainingDayIndexToAdd) {
            $day = $daysOfWeek->where('index', '=', $trainingDayIndexToAdd)->first();
            $trainingType = $trainingHelpers->getTrainingType($trainingTypes, $trainingDayIndexToAdd);
            Training::create([
                'customer_id' => $customerId,
                'day_id' => $day->id,
                'workout_type' => $trainingType[0]['name']
            ]);
        }
        foreach ($trainingsToEdit as $trainingToEdit) {
            $day = $daysOfWeek->where('id', '=', $trainingToEdit->day_id)->first();
            $trainingType = $trainingHelpers->getTrainingType($trainingTypes, $day->index);
            $trainingToEdit->workout_type = $trainingType[0]['name'];
            $trainingToEdit->save();
        }

        foreach ($dayExercises as $dayExercise) {
            $innerExercise = $dayExercise['exercise'];
            $dbExercise = TrainingDayExercise::find($innerExercise['id']);
            if ($dbExercise) {
                $dbExercise->rpe_scale = $innerExercise['rpe'];
                $dbExercise->reps_count = $innerExercise['reps'];
                $dbExercise->break_length_seconds = $innerExercise['breakLength'];
                $dbExercise->sets_count = $innerExercise['sets'];
                $dbExercise->save();
            } else {
                $day = $daysOfWeek->where('index', '=', $dayExercise['dayIndex'])->first();
                $training = Training::where('day_id', $day->id)->first();
                TrainingDayExercise::create([
                    'order' => $dayExercise['index'],
                    'sets_count' => $innerExercise['sets'],
                    'reps_count' => $innerExercise['reps'],
                    'rpe_scale' => $innerExercise['rpe'],
                    'break_length_seconds' => $innerExercise['breakLength'],
                    'exercise_id' => $innerExercise['id'],
                    'training_id' => $training->id
                ]);
            }
        }

        $trainings = $helpers->getCustomerTrainings($customerId);
        $trainingsData = $this->trainingHelpers->getTrainingsData($trainings);
        return response([
            'customerId' => intval($customerId),
            'training' => $trainingsData
        ],200);
    }

    public function deletePlanChangeRequest(TrainingPlanChangeRequest $request) {
        $request->delete();
        return response(null,200);
    }
}
