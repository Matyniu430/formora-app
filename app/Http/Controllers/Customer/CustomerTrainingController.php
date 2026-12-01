<?php

namespace App\Http\Controllers\Customer;

use App\Helpers\ChangeRequestHelpers;
use App\Helpers\TrainingHelpers;
use App\Http\Controllers\Controller;
use App\Http\Requests\ChangeRequest;
use App\Models\Customer;
use App\Models\DayOfWeek;
use App\Models\Exercise;
use App\Models\ExhaustedMuscleGroup;
use App\Models\MuscleGroup;
use App\Models\OwnTrainingActivity;
use App\Models\Training;
use App\Models\TrainingPlanChangeRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CustomerTrainingController extends Controller
{
    protected $trainingHelpers;
    protected $changeRequestHelpers;

    public function __construct()
    {
        $this->trainingHelpers = new TrainingHelpers();
        $this->changeRequestHelpers = new ChangeRequestHelpers();
    }

    public function index()
    {
        $user = Auth::user();
        if ($user->role === "admin") {
            //return redirect()->route('admin.users');
        }
        $customer = Customer::where('user_id', $user->id)->first();
        $trainings = Training::where('customer_id', $customer->id)
            ->whereNull('microcycle_id')->with('trainingDayExercises.exercise')->get();
        $clientExercises = [];
        $ownActivityMsg = $this->trainingHelpers->getOwnActivityMessage($customer->id);

        foreach ($trainings as $training) {
            $dayExercises = $training->trainingDayExercises;
            $dayIndex = DayOfWeek::where('id', $training->day_id)->first();
            foreach ($dayExercises as $dayExercise) {
                $exercise = Exercise::find($dayExercise->exercise_id)->with(['primaryMuscleGroups', 'secondaryMuscleGroups', 'type', 'movementPattern'])->first();
                $mistakes = $exercise->mistakes;
                $clientExerciseMistakes = [];
                foreach ($mistakes as $mistake) {
                    $clientExerciseMistakes[] = [
                        'name' => $mistake->name,
                        'details' => $mistake->details,
                        'badTechniqueVideoUrl' => $mistake->bad_technique_video_url,
                        'correctTechniqueVideoUrl' => $mistake->correct_technique_video_url
                    ];
                }
                $clientExercises[] = [
                    'heading' => $exercise->name,
                    'videoUrl' => $exercise->video_url,
                    'index' => $dayExercise->order,
                    'dayIndex' => $dayIndex->index,
                    'rpe' => $dayExercise->rpe_scale,
                    'sets' => $dayExercise->sets_count,
                    'reps' => $dayExercise->reps_count,
                    'type' => $exercise->type[0]->name,
                    'mistakes' => $clientExerciseMistakes,
                    'primaryMuscles' => array_column($exercise->primaryMuscleGroups->toArray(), 'name'),
                    'secondaryMuscles' => array_column($exercise->secondaryMuscleGroups->toArray(), 'name'),
                    'movementPattern' => $exercise->movementPattern[0]->name,
                    'breakLength' => $dayExercise->break_length_seconds,
                ];
            }
        }

        return Inertia::render('customer/training', [
            'initialExercises' => $clientExercises,
            'initialOwnActivityMessage' => $ownActivityMsg
        ]);
    }

    public function storeOwnActivity(Request $request)
    {
        $customerUserId = Auth::id();
        $customer = Customer::where('user_id', $customerUserId)->first();
        $validated = $request->validate([
            'met' => 'required_without:burnedCalories|string',
            'burnedCalories' => 'required_without:met|numeric',
            'activityDuration' => 'required_without:burnedCalories|numeric',
            'exhaustedMuscles' => 'string'
        ]);
        $matchingMuscleGroups = [];
        $exhaustedMuscleGroups = json_decode($validated['exhaustedMuscles'], true);
        if (!in_array('nie', $exhaustedMuscleGroups)) {
            $matchingMuscleGroups = MuscleGroup::whereIn('name', $exhaustedMuscleGroups)->get();
        }
        $currentDate = now();
        $currentDateHour = $currentDate->hour;
        $isNow = true;
        if ($currentDate->minute >= 31) {
            $currentDateHour = $currentDateHour + 1;
        }
        if ($currentDateHour > 20) {
            $currentDate->addDay();
            $isNow = false;
        }
        $burnedCalories = null;
        if (isset($validated['burnedCalories'])) {
            $burnedCalories = $validated['burnedCalories'];
        } else {
            $burnedCalories = $validated['met'] * $customer->weight_kg * $validated['activityDuration'];
        }
        $ownTrainingActivity = OwnTrainingActivity::create([
            'date' => $currentDate,
            'burned_calories' => $burnedCalories,
            'customer_id' => $customer->id
        ]);
        if (count($matchingMuscleGroups) > 0) {
            foreach ($matchingMuscleGroups as $matchingMuscleGroup) {
                ExhaustedMuscleGroup::create([
                    'own_training_activity_id' => $ownTrainingActivity->id,
                    'muscle_group_id' => $matchingMuscleGroup->id
                ]);
            }
            $msg = $isNow === true ? $this->trainingHelpers->getOwnActivityMessage($customer->id) : null;
            return response()->json([
                'msg' => $msg
            ], 201);
        }
        return response()->json([
            'msg' => null
        ], 201);
    }

    public function upsertPlanChangeRequest(ChangeRequest $request) {
        $validated = $request->validated();
        return $this->changeRequestHelpers->upsertChangeRequest($validated['reason'],$validated['newType'],$validated['newGoal'],TrainingPlanChangeRequest::class,'trainingPlanChangeRequest');
    }

}
