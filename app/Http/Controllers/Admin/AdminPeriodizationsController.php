<?php

namespace App\Http\Controllers\Admin;

use App\Helpers\ArrayHelpers;
use App\Helpers\ObjectHelpers;
use App\Helpers\TrainingHelpers;
use App\Http\Controllers\Controller;
use App\Models\DayOfWeek;
use App\Models\Mesocycle;
use App\Models\Periodization;
use App\Models\PeriodizationMesocycle;
use App\Models\PeriodizationMesocycleMicrocycle;
use App\Models\Training;
use App\Models\TrainingDayExercise;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminPeriodizationsController extends Controller
{
    protected $upsertValidationRules;
    protected $helpers;
    protected $trainingHelpers;
    protected $arrayHelpers;
    protected $objectHelpers;

    public function __construct()
    {
        $this->upsertValidationRules = [
            'customerId' => 'required|numeric',
            'trainings' => 'required|string',
            'clientTrainings' => 'required|string',
            'hasMuscleImbalance' => 'required|string',
            'mesocycles' => 'required|string',
            'microcycles' => 'required|string',
            'periodizationType' => 'required|string',
            'periodizationStartDate' => 'required|date_format:Y-m-d',
            'periodizationEndDate' => 'required|date_format:Y-m-d'
        ];
        $this->trainingHelpers = new TrainingHelpers();
        $this->arrayHelpers = new ArrayHelpers();
        $this->objectHelpers = new ObjectHelpers();
        $this->helpers = new class($this->trainingHelpers) {
            private $trainingHelpers;
            public function __construct($trainingHelpers)
            {
                $this->trainingHelpers = $trainingHelpers;
            }
            function getDecodedData($validated)
            {
                $trainings = json_decode($validated['trainings'], true);
                $mesocycles = json_decode($validated['mesocycles'], true);
                $microcycles = json_decode($validated['microcycles'], true);
                return [$trainings, $mesocycles, $microcycles];
            }
            function filterFn($o, $mesocycleToAdd)
            {
                return $o['mesocycleIndex'] === $mesocycleToAdd['index'];
            }
            function getMesocycleData($trainings, $microcycles, $mesocycleToAdd)
            {
                $mesocycleTrainings = array_values(array_filter($trainings, function ($t) use ($mesocycleToAdd) {
                    return $this->filterFn($t, $mesocycleToAdd);
                }));
                $mesocycleMicrocycles = array_values(array_filter($microcycles, function ($m) use ($mesocycleToAdd) {
                    return $this->filterFn($m, $mesocycleToAdd);
                }));
                return [$mesocycleTrainings, $mesocycleMicrocycles];
            }
            function createTrainingDayExercise($dayExercise, $dayId, $workoutType = null, $microcycleId = null, $customerId = null, $training = null)
            {
                $innerExercise = $dayExercise['exercise'];
                if ($training === null && $workoutType !== null && $microcycleId !== null && $customerId !== null) {
                    $training = Training::create([
                        'workout_type' => $workoutType,
                        'customer_id' => $customerId,
                        'microcycle_id' => $microcycleId,
                        'day_id' => $dayId
                    ]);
                }
                TrainingDayExercise::create([
                    'rpe_scale' => $innerExercise['rpe'],
                    'sets_count' => $innerExercise['sets'],
                    'reps_count' => $innerExercise['reps'],
                    'break_length_seconds' => $innerExercise['breakLength'],
                    'exercise_id' => $innerExercise['id'],
                    'training_id' => $training->id,
                    'order' => $dayExercise['index']
                ]);
                return $training;
            }
            function createOrUpdateTrainingWithExercise($trainingToUpdate, $dayId, $mesocycleTraining, $dayIndex, $dayExercise, $dbMicrocycleTraining, $customerId)
            {
                if ($trainingToUpdate === null) {
                    $workoutType = array_values(array_filter($mesocycleTraining['trainingTypes'], function ($t) use ($dayIndex) {
                        return $t['dayIndex'] === $dayIndex;
                    }))[0]['name'];
                    $trainingToUpdate = $this->createTrainingDayExercise($dayExercise, $dayId, $workoutType, $dbMicrocycleTraining['microcycle_id'], $customerId);
                } else {
                    $this->createTrainingDayExercise($dayExercise, $dayId, null, null, null, $trainingToUpdate);
                }
                return $trainingToUpdate;
            }
            function store($mesocycleMicrocycles = null, $mesocycle = null, $dbMesocycle = null, $periodizationId, $periodizationType = null, $mesocycleTrainings, $customerId, $periodizationMesocycleId = null)
            {
                $periodizationMesocycle = null;
                if ($mesocycleMicrocycles && $mesocycle && $dbMesocycle && $periodizationType) {
                    $microcyclesAmount = count($mesocycleMicrocycles);
                    $periodizationMesocycle = PeriodizationMesocycle::create([
                        'periodization_id' => $periodizationId,
                        'mesocycle_id' => $dbMesocycle->id,
                        'duration_weeks' => $periodizationType !== "falowa dniowa" ? $microcyclesAmount : null,
                        'duration_days' => $periodizationType === "falowa dniowa" ? $microcyclesAmount : null,
                        'order' => $mesocycle['index']
                    ]);
                }
              
                foreach ($mesocycleTrainings as $mesocycleTraining) {
                    $microcycle = PeriodizationMesocycleMicrocycle::create([
                        'periodization_id' => $periodizationId,
                        'periodization_mesocycle_id' => $periodizationMesocycle !== null ? $periodizationMesocycle->id : $periodizationMesocycleId,
                        'order' => $mesocycleTraining['microcycleIndex']
                    ]);
                    $this->trainingHelpers->store($mesocycleTraining['trainingTypes'], $mesocycleTraining['exercises'], $mesocycleTraining['daysIndexes'], $customerId, null,$microcycle->id);
                }
            }
        };
    }

    public function index()
    {
        return Inertia::render('admin/shop');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            ...$this->upsertValidationRules,
            'clientTrainings' => 'required|string'
        ]);
        $helpers = $this->helpers;
        [$trainings, $mesocycles, $microcycles] = $helpers->getDecodedData($validated);
        $startRaw = trim($validated['periodizationStartDate']);
        $endRaw = trim($validated['periodizationEndDate']);
        $periodizationStartDate = Carbon::createFromFormat('Y-m-d', $startRaw)->format('Y-m-d');
        $periodizationEndDate = Carbon::createFromFormat('Y-m-d', $endRaw)->format('Y-m-d');
        $customerId = $validated['customerId'];
        $hasMuscleImbalance = $validated['hasMuscleImbalance'];
        $clientTrainings = json_decode($validated['clientTrainings'], true);
        $periodization = Periodization::create([
            'type' => $validated['periodizationType'],
            'start_date' => $periodizationStartDate,
            'end_date' => $periodizationEndDate,
            'has_muscle_imbalance' => $hasMuscleImbalance === "tak" ? true : false,
            'customer_id' => $validated['customerId']
        ]);
        $periodizationType = $validated['periodizationType'];

        foreach ($mesocycles as $mesocycle) {
            $dbMesocycle = Mesocycle::where('name', $mesocycle['name'])->first();
            $mesocycleMicrocycles = array_filter($microcycles, function ($m) use ($mesocycle) {
                if ($m['mesocycleIndex'] === $mesocycle['index']) return true;
                return false;
            });
            $mesocycleTrainings = array_filter($trainings, function ($t) use ($mesocycle) {
                if ($t['mesocycleIndex'] === $mesocycle['index']) return true;
                return false;
            });
            $helpers->store($mesocycleMicrocycles, $mesocycle, $dbMesocycle, $periodization->id, $periodizationType, $mesocycleTrainings, $customerId);
        }
        return response([
            'periodization' => [
                'selectedPeriodizationType' => $periodizationType,
                'selectedHasUserMuscleImbalance' => $hasMuscleImbalance,
                'selectedMesocyclesOptionIndexes' => array_column($mesocycles, 'index'),
                'microcyclesInMesocycles' => $microcycles,
                'requestTrainings' => $trainings,
                'clientTrainings' => $clientTrainings,
                'startDate' => $periodizationStartDate,
                'endDate' => $periodizationEndDate
            ],
            'customerId' => intval($customerId)
        ], 200);
    }

    public function update(Request $request)
    {
        $validated = $request->validate($this->upsertValidationRules);
        $helpers = $this->helpers;
        $objectHelpers = $this->objectHelpers;
        $arrayHelpers = $this->arrayHelpers;
        [$trainings, $mesocycles, $microcycles] = $helpers->getDecodedData($validated);
        $clientTrainings = json_decode($validated['clientTrainings'], true);
        $customerId = $validated['customerId'];
        $periodizationType = $validated['periodizationType'];
        $hasMuscleImbalance = $validated['hasMuscleImbalance'];
        $periodizationToEdit = Periodization::where('customer_id', $customerId)->with('mesocycles.microcycles.trainings.trainingDayExercises')->first();
        $periodizationToEdit->type = $periodizationType;
        $periodizationToEdit->has_muscle_imbalance = $hasMuscleImbalance === "tak" ? true : false;
        $dbPeriodizationMesocycles = $periodizationToEdit->mesocycles;
        $startRaw = trim($validated['periodizationStartDate']);
        $endRaw = trim($validated['periodizationEndDate']);
        $periodizationStartDate = Carbon::createFromFormat('Y-m-d', $startRaw)->format('Y-m-d');
        $periodizationEndDate = Carbon::createFromFormat('Y-m-d', $endRaw)->format('Y-m-d');
        $periodizationToEdit->start_date = $periodizationStartDate;
        $periodizationToEdit->end_date = $periodizationEndDate;
        $mesocyclesResult = $objectHelpers->getInnerObjects($mesocycles, $dbPeriodizationMesocycles->toArray(), function ($m, $dbPM) {
            $dbMesocycle = Mesocycle::find($dbPM['mesocycle_id']);
            return $dbMesocycle->name === $m['name'];
        });
        $mesocyclesToEdit = $mesocyclesResult['objectsToEdit'];
        $mesocyclesToAdd = $mesocyclesResult['objectsToAdd'];
        $mesocyclesToDelete = $mesocyclesResult['objectsToDelete'];
        foreach ($mesocyclesToDelete as $mesocycleToDelete) {
            $microcyclesToDelete = $mesocycleToDelete['microcycles'];
            foreach ($microcyclesToDelete as $microcycleToDelete) {
                foreach ($microcycleToDelete['trainings'] as $microcycleTraining) {
                    Training::find($microcycleTraining['id'])->delete();
                }
                PeriodizationMesocycle::find($mesocycleToDelete['id'])->delete();
            }
        }
        foreach ($mesocyclesToAdd as $mesocycleToAdd) {
            $dbMesocycle = Mesocycle::where('name', $mesocycleToAdd['name'])->first();
            [$mesocycleTrainings, $mesocycleMicrocycles] = $helpers->getMesocycleData($trainings, $microcycles, $mesocycleToAdd);
            $helpers->store($mesocycleMicrocycles, $mesocycleToAdd, $dbMesocycle, $periodizationToEdit->id, $periodizationType, $mesocycleTrainings, $customerId);
        }

        foreach ($mesocyclesToEdit as $mesocycleToEdit) {
            [$mesocycleTrainings, $mesocycleMicrocycles] = $helpers->getMesocycleData($trainings, $microcycles, $mesocycleToEdit['objectInput']);
            $dbMicrocycles = $mesocycleToEdit['dbObject']['microcycles'];
            $dbMesocycle = $mesocycleToEdit['dbObject'];
            $microcyclesAmount = $mesocycleMicrocycles[0]['amount'];
            if ($microcyclesAmount > count($dbMicrocycles)) {
                $trainingsToAdd = array_values(array_filter($mesocycleTrainings, function ($t) use ($arrayHelpers, $dbMicrocycles) {
                    $result = $arrayHelpers->arrayFind($dbMicrocycles, function ($m) use ($t) {
                        return $m['order'] === $t['microcycleIndex'];
                    });
                    if ($result === null) return true;
                    return false;
                }));
                $helpers->store(null, null, null, $periodizationToEdit->id, null, $trainingsToAdd, $customerId, $dbMesocycle['id']);
            } else if ($microcyclesAmount < count($dbMicrocycles)) {
                $microcyclesToRemove = array_slice($dbMicrocycles, -$microcyclesAmount);
                foreach ($microcyclesToRemove as $microcycleToRemove) {
                    $trainings = $microcycleToRemove['trainings'];
                    foreach ($trainings as $training) {
                        $trainingToRemove = Training::find($training['id']);
                        $trainingToRemove->delete();
                    }
                    PeriodizationMesocycleMicrocycle::find($microcycleToRemove['id'])->delete();
                }
            } else {
                foreach ($mesocycleTrainings as $mesocycleTraining) {
                    foreach ($dbMicrocycles as $dbMicrocycle) {
                        if ($dbMicrocycle['order'] === $mesocycleTraining['microcycleIndex']) {
                            $dbMicrocycleTrainings = $dbMicrocycle['trainings'];
                            $inputDaysIndexes = $mesocycleTraining['daysIndexes'];
                            $dbMicrocycleTrainingDayIndexes = array_map(function ($t) {
                                return DayOfWeek::where('id', $t['day_id'])->first()->index;
                            }, $dbMicrocycleTrainings);
                            foreach ($dbMicrocycleTrainings as $dbMicrocycleTraining) {
                                $day = DayOfWeek::where('id', $dbMicrocycleTraining['day_id'])->first();
                                $dayIndex = $day->index;
                                if (in_array($dayIndex, $mesocycleTraining['daysIndexes'])) {
                                    $dayExercises = array_filter($mesocycleTraining['exercises'], function ($e) use ($dayIndex) {
                                        return $dayIndex === $e['dayIndex'];
                                    });
                                    $trainingToUpdate = Training::where('microcycle_id', $dbMicrocycleTraining['microcycle_id'])->first();
                                    foreach ($dayExercises as $dayExercise) {
                                        $dbMicrocycleTrainingDayExercise = array_values(array_filter($dbMicrocycleTraining['training_day_exercises'], function ($e) use ($dayExercise) {
                                            return $dayExercise['index'] === $e['order'];
                                        }));
                                        if (count($dbMicrocycleTrainingDayExercise) > 0) {
                                            $dbMicrocycleTrainingDayExercise = $dbMicrocycleTrainingDayExercise[0];
                                            $innerExercise = $dayExercise['exercise'];
                                            $trainingDayExercise = TrainingDayExercise::where([
                                                ['training_id', '=', $dbMicrocycleTrainingDayExercise['training_id']],
                                                ['exercise_id', '=', $dbMicrocycleTrainingDayExercise['exercise_id']],
                                            ])->first();
                                            $trainingDayExercise->update([
                                                'rpe_scale' => $innerExercise['rpe'],
                                                'sets_count' => $innerExercise['sets'],
                                                'reps' => $innerExercise['reps'],
                                                'break_length_seconds' => $innerExercise['breakLength'],
                                            ]);
                                        } else {
                                            $trainingToUpdate = $helpers->createOrUpdateTrainingWithExercise($trainingToUpdate, $day->id, $mesocycleTraining, $dayIndex, $dayExercise, $dbMicrocycleTraining, $customerId);
                                        }
                                    }
                                } else {
                                    $trainingToDelete = Training::find($dbMicrocycleTraining['id']);
                                    $trainingToDelete->delete();
                                }
                            }
                            foreach ($inputDaysIndexes as $inputDayIndex) {
                                if (!in_array($inputDayIndex, $dbMicrocycleTrainingDayIndexes)) {
                                    $dayExercises = array_filter($mesocycleTraining['exercises'], function ($e) use ($inputDayIndex) {
                                        return $e['dayIndex'] === $inputDayIndex;
                                    });
                                    $trainingToUpdate = null;
                                    $day = DayOfWeek::where('index', $inputDayIndex)->first();
                                    foreach ($dayExercises as $dayExercise) {
                                        $trainingToUpdate = $helpers->createOrUpdateTrainingWithExercise($trainingToUpdate, $day->id, $mesocycleTraining, $inputDayIndex, $dayExercise, $dbMicrocycleTraining, $customerId);
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
        $periodizationToEdit->save();

        return response([
            'periodization' => [
                'selectedPeriodizationType' => $periodizationType,
                'selectedHasUserMuscleImbalance' => $hasMuscleImbalance,
                'selectedMesocyclesOptionIndexes' => array_column($mesocycles, 'index'),
                'microcyclesInMesocycles' => $microcycles,
                'requestTrainings' => $trainings,
                'clientTrainings' => $clientTrainings,
                'startDate' => $periodizationStartDate,
                'endDate' => $periodizationEndDate
            ],
            'customerId' => intval($customerId)
        ], 200);
    }
}
