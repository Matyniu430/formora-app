<?php

namespace App\Http\Controllers\Admin;

use App\Helpers\ChatHelpers;
use App\Helpers\DietHelpers;
use App\Helpers\ExerciseHelpers;
use App\Helpers\TrainingHelpers;
use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\DayOfWeek;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class AdminUsersController extends Controller
{
    protected $exerciseHelpers;
    protected $trainingsHelpers;
    protected $dietHelpers;
    protected $chatHelpers;
    protected $helpers;

    public function __construct()
    {
        $this->exerciseHelpers = new ExerciseHelpers();
        $this->trainingsHelpers = new TrainingHelpers();
        $this->dietHelpers = new DietHelpers();
        $this->chatHelpers = new ChatHelpers();
        $this->helpers = new class {
            function getClientChangeRequest($request)
            {
                return [
                    'id' => $request->id,
                    'reason' => $request->reason,
                    'newGoal' => $request->new_goal,
                    'newType' => $request->new_type,
                ];
            }
        };
    }
    public function index()
    {
        $helpers = $this->helpers;
        $adminUserId = Auth::id();
        $customers = Customer::with([
            'trainings' => function ($query) {
                $query->whereNull('microcycle_id')
                    ->with('trainingDayExercises');
            },
            'questionnaire.intolerances.intolerance',
            'questionnaire.preferredDietType.type',
            'questionnaire.preferredCuisines.cuisine',
            'trainingGoal',
            'periodization.mesocycles.microcycles.trainings.trainingDayExercises.exercise',
            'diet.dietDays.meals.recipe.ingredients',
            'diet.dietDays.meals.changeRequest',
            'supplements.supplement',
            'trainingPlanChangeRequest',
            'dietChangeRequest',
            'user'
        ])->whereHas('questionnaire')
            ->paginate(2);

        $initialUsers = [];
        $trainingsHelpers = $this->trainingsHelpers;
        $dietHelpers = $this->dietHelpers;
        foreach ($customers as $customer) {
            $customerUser = $customer->user;
            $defaultUserData = [
                'id' => $customer->id,
                'userId' => $customerUser->id,
                'chatMessages' => $this->chatHelpers->getChatMessages($adminUserId, $customerUser->id),
                'email' => $customerUser->email,
                'name' => $customerUser->name,
                'phoneNumber' => $customerUser->phone_number ?? "514257250"
            ];
            $userDataToAdd = [
                ...$defaultUserData
            ];
            if ($customer->supplements !== null) {
                $supplementIds = [];
                foreach ($customer->supplements as $userSupplement) {
                    $supplementIds[] = $userSupplement->supplement_id;
                }
                $userDataToAdd = [
                    ...$userDataToAdd,
                    'supplementIds' => $supplementIds
                ];
            }

            if ($customer->periodization !== null) {
                $periodization = $customer->periodization;
                $periodizationType = $periodization->type;
                $startDate = $periodization->start_date;
                $endDate = $periodization->end_date;
                $muscleImbalanceInfo = $periodization->has_muscle_imbalance ? "tak" : "nie";
                $microcyclesInMesocycles = [];
                $requestTrainings = [];
                $clientTrainings = [];
                $mesocycles = $periodization->mesocycles;
                $selectedMesocyclesOptionIndexes = [];
                foreach ($mesocycles as $mesocycle) {
                    $microcyclesInMesocycles[] = [
                        'mesocycleIndex' => $mesocycle->order,
                        'amount' => count($mesocycle->microcycles)
                    ];
                    $microcycles = $mesocycle->microcycles;
                    $selectedMesocyclesOptionIndexes[] = $mesocycle->order;
                    foreach ($microcycles as $microcycle) {
                        $daysIndexes = [];
                        $trainingTypes = [];
                        $exercises = [];
                        $trainings = $microcycle->trainings;
                        $clientTrainings[] = [
                            ...$trainingsHelpers->getTrainingsData($trainings),
                            'mesocycleIndex' => $mesocycle->order,
                            'microcycleIndex' => $microcycle->order
                        ];
                        foreach ($trainings as $training) {
                            $dayIndex = DayOfWeek::where('id', $training->day_id)->first()->index;
                            $daysIndexes[] = $dayIndex;
                            $trainingTypes[] = [
                                'dayIndex' => $dayIndex,
                                'name' => $training->workout_type
                            ];
                            $dayExercises = $training->trainingDayExercises;
                            foreach ($dayExercises as $dayExercise) {
                                $exercises[] = [
                                    'exercise' => [
                                        'id' => $dayExercise->exercise_id,
                                        'rpe' => $dayExercise->rpe_scale,
                                        'sets' => $dayExercise->sets_count,
                                        'reps' => $dayExercise->reps_count,
                                        'breakLength' => $dayExercise->break_length_seconds
                                    ],
                                    'dayIndex' => $dayIndex,
                                    'index' => $dayExercise->order
                                ];
                            }
                        }
                        $requestTrainings[] = [
                            'microcycleIndex' => $microcycle->order,
                            'mesocycleIndex' => $mesocycle->order,
                            'daysIndexes' => $daysIndexes,
                            'customerId' => $customer->id,
                            'exercises' => $exercises,
                            'trainingTypes' => $trainingTypes
                        ];
                    }
                }
                $periodization = [
                    'selectedPeriodizationType' => $periodizationType,
                    'selectedHasUserMuscleImbalance' => $muscleImbalanceInfo,
                    'selectedMesocyclesOptionIndexes' => $selectedMesocyclesOptionIndexes,
                    'microcyclesInMesocycles' => $microcyclesInMesocycles,
                    'requestTrainings' => $requestTrainings,
                    'clientTrainings' => $clientTrainings,
                    'startDate' => $startDate,
                    'endDate' => $endDate,
                ];
                $userDataToAdd = [
                    ...$userDataToAdd,
                    'periodization' => $periodization
                ];
            }
            if ($customer->diet !== null) {
                $diet = $customer->diet;
                $dietDays = $diet->dietDays;
                $dietGoal = $diet->goal;
                $dietType = $diet->type;
                $dietHydration = $diet->hydration_litres;
                $dietProteinIntake = $diet->protein_g;
                $dietData = $dietHelpers->getDietData($dietDays);
                $userDataToAdd = [
                    ...$userDataToAdd,
                    'diet' => [
                        ...$dietData,
                        'goal' => $dietGoal,
                        'type' => $dietType,
                        'hydration' => $dietHydration,
                        'proteinIntake' => $dietProteinIntake,
                    ]
                ];
            }
            if (count($customer->trainings) > 0) {
                $trainings = $customer->trainings;
                $trainingsData = $trainingsHelpers->getTrainingsData($trainings);
                $userDataToAdd = [
                    ...$userDataToAdd,
                    'training' => [
                        ...$trainingsData,
                        'trainingGoal' => $customer->trainingGoal->goal
                    ]
                ];
            }
            if ($customer->trainingPlanChangeRequest !== null) {
                $changeRequest = $customer->trainingPlanChangeRequest;
                $userDataToAdd['trainingPlanChangeRequest'] = $helpers->getClientChangeRequest($changeRequest);
            }
            if ($customer->dietChangeRequest !== null) {
                $changeRequest = $customer->dietChangeRequest;
                $userDataToAdd['dietChangeRequest'] = $helpers->getClientChangeRequest($changeRequest);
            }
            $customerQuestionnaire = $customer->questionnaire;

            $clientQuestionnaire = [
                'likedFoods' => $customerQuestionnaire->liked_foods,
                'dislikedFoods' => $customerQuestionnaire->disliked_foods,
                'dailyRoutine' => $customerQuestionnaire->daily_routine,
                'dietGoal' => $customerQuestionnaire->diet_goal,
                'cookingLevel' => $customerQuestionnaire->cooking_level,
                'preferredMealCount' => $customerQuestionnaire->preferred_meal_count
            ];

            if ($customerQuestionnaire->intolerances->isNotEmpty()) {
                $clientQuestionnaire['allergies'] = $customerQuestionnaire->intolerances
                    ->map(fn($relation) => $relation->intolerance->spoonacular_name)
                    ->toArray();
            }
       
            if ($customerQuestionnaire->preferredDietType) {
                $clientQuestionnaire['preferredDietType'] = $customerQuestionnaire->preferredDietType->type->spoonacular_name;
            }
 
            if ($customerQuestionnaire->preferredCuisines->isNotEmpty()) {
                $clientQuestionnaire['preferredCuisines'] = $customerQuestionnaire->preferredCuisines
                    ->map(fn($relation) => $relation->cuisine->spoonacular_name)
                    ->toArray();
            }

            $allHeadings = [
                ["key" => "allergies", "value" => "Alergie"],
                ["key" => "dislikedFoods", "value" => "Nielubiane produkty"],
                ["key" => "likedFoods", "value" => "Ulubione produkty"],
                ["key" => "dailyRoutine", "value" => "Tryb dnia"],
                ["key" => "dietGoal", "value" => "Cel diety"],
                ["key" => "preferredDietType", "value" => "Preferowany typ diety"],
                ["key" => "preferredCuisines", "value" => "Preferowane kuchnie"],
                ["key" => "preferredMealCount", "value" => "Preferowana liczba posiłków"],
                ["key" => "cookingLevel", "value" => "Poziom gotowania"],
            ];

            $clientQuestionnaire['headings'] = array_values(array_filter($allHeadings, fn($h) => array_key_exists($h['key'], $clientQuestionnaire)));
    
            $userDataToAdd['questionnaire'] = $clientQuestionnaire;
            $initialUsers[] = $userDataToAdd;
        }
        return Inertia::render('admin/users', [
            'currentlyLoggedAdminUserId' => $adminUserId,
            'initialUsers' => $initialUsers,
            'pagination' => [
                'lastPage' => $customers->lastPage(),
                'currentPage' => $customers->currentPage(),
            ]
        ]);
    }
}
