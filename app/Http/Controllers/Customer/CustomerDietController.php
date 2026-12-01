<?php

namespace App\Http\Controllers\Customer;

use App\Helpers\ChangeRequestHelpers;
use App\Helpers\ErrorHelpers;
use App\Http\Controllers\Controller;
use App\Http\Requests\ChangeRequest;
use App\Models\Customer;
use App\Models\DayOfWeek;
use App\Models\DietChangeRequest;
use App\Models\DietDayMeal;
use App\Models\DishChangeRequest;
use App\Models\OwnDietDayMeal;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Date;
use Inertia\Inertia;

class CustomerDietController extends Controller
{
    protected $changeRequestHelpers;
    protected $errorHelpers;
    protected $helpers;

    public function __construct()
    {
        $this->changeRequestHelpers = new ChangeRequestHelpers();
        $this->errorHelpers = new ErrorHelpers();
        $this->helpers = new class {
            function formatOwnDietDayMeals($meals)
            {
                $clientMeals = [];
                foreach ($meals as $meal) {
                    $clientMeals[] = [
                        'id' => $meal->id,
                        'calories' => $meal->calories,
                        'carbohydrates' => $meal->carbohydrates,
                        'protein' => $meal->protein,
                        'fat' => $meal->fat,
                    ];
                }
                return $clientMeals;
            }
        };
    }

    public function index()
    {
        $user = Auth::user();
        if ($user->role === "admin") {
            //return redirect()->route('admin.users');
        }
        $customer = Customer::where('user_id', $user->id)->with([
            'diet.dietDays.meals.recipe.ingredients',
            'diet.dietDays.meals.changeRequest',
            'diet.ownDayMeals',
            'ownTrainingActivities'
        ])->first();
        $diet = $customer->diet;
        $data = [
            'initialDishes' => []
        ];
        if (isset($diet)) {
            $dietDays = $diet->dietDays;
            $dietType = $diet->type;
            $dietGoal = $diet->goal;
            $dietHydration = $diet->hydration_litres;
            $dietProteinIntake = $diet->protein_g;
            $clientDishes = [];
            foreach ($dietDays as $dietDay) {
                $meals = $dietDay->meals;
                $dayIndex = DayOfWeek::where('id', $dietDay->day_id)->first()->index;
                foreach ($meals as $meal) {
                    $recipe = $meal->recipe;
                    $clientRecipeIngredients = [];
                    $recipeIngredients = $recipe->ingredients;
                    foreach ($recipeIngredients as $recipeIngredient) {
                        $clientRecipeIngredients[] = [
                            'name' => $recipeIngredient->name,
                            'requiredAmount' => $recipeIngredient->required_amount
                        ];
                    }
                    $clientRecipe = [
                        'ingredients' => $clientRecipeIngredients,
                        'instructions' => $recipe->instructions
                    ];
                    $clientDishes[] = [
                        'id' => $meal->id,
                        'calories' => $meal->calories,
                        'heading' => $meal->name,
                        'protein' => $meal->protein,
                        'fat' => $meal->fat,
                        'carbohydrates' => $meal->carbohydrates,
                        'dayIndex' => $dayIndex,
                        'index' => $meal->order,
                        'imageUrl' => $meal->image_url,
                        'preparationTime' => $meal->preparation_time_minutes,
                        'recipe' => $clientRecipe
                    ];
                }
            }
            $data = [
                'initialDishes' => $clientDishes,
                'dietType' => $dietType,
                'dietGoal' => $dietGoal,
                'dietHydration' => $dietHydration,
                'dietProteinIntake' => $dietProteinIntake,
            ];
            $ownDietDayMeals = $diet->ownDayMeals->where('date', Carbon::now()->format('Y-m-d'));
            if (count($ownDietDayMeals) > 0) {
                $clientOwnDietDayMeals = $this->helpers->formatOwnDietDayMeals($ownDietDayMeals);
                $data['initialOwnDishes'] = $clientOwnDietDayMeals;
            }
            $ownTrainingActivites = $customer->ownTrainingActivities->where('date',Carbon::now()->format('Y-m-d'));
            $NEATCaloriesCount = 0;
            if (count($ownTrainingActivites) > 0) {
                foreach($ownTrainingActivites as $activity) {
                    $NEATCaloriesCount+= $activity->burned_calories;
                }
            }
            if ($NEATCaloriesCount > 0) $data['NEATCaloriesCount'] = $NEATCaloriesCount;
        }
        return Inertia::render('customer/diet', $data);
    }

    public function upsertDietChangeRequest(ChangeRequest $request)
    {
        $validated = $request->validated();
        return $this->changeRequestHelpers->upsertChangeRequest($validated['reason'], $validated['newType'], $validated['newGoal'], DietChangeRequest::class, 'dietChangeRequest');
    }

    public function storeOwnDish(Request $request)
    {
        $validated = $request->validate([
            'calories' => 'required|numeric',
            'protein' => 'required|numeric',
            'fat' => 'required|numeric',
            'carbohydrates' => 'required|numeric',
        ]);
        $currentDate = Date::now()->format('Y-m-d');
        $customerUserId = Auth::id();
        $customer = Customer::where('user_id', $customerUserId)->first();
        $query = [
            'date' => $currentDate,
            'customer_id' => $customer->id
        ];
        $userOwnDietDayMeals = OwnDietDayMeal::where($query)->get();
        if (count($userOwnDietDayMeals) === 2) {
            return $this->errorHelpers->throwError('maksymalna ilość własnych posiłków na dzień to 2');
        } else if (count($userOwnDietDayMeals) === 1) {
            if ($userOwnDietDayMeals[0]->calories >= 400) {
                return $this->errorHelpers->throwError('maksymalna ilość kalorii własnych dań to 400kcal dziennie');
            }
        }
        OwnDietDayMeal::create([
            'calories' => $validated['calories'],
            'protein' => $validated['protein'],
            'fat' => $validated['fat'],
            'carbohydrates' => $validated['carbohydrates'],
            'customer_id' => $customer->id,
            'date' => $currentDate
        ]);

        $updatedOwnDietDayMeals = OwnDietDayMeal::where($query)->get();
        $clientOwnDietDayMeals = $this->helpers->formatOwnDietDayMeals($updatedOwnDietDayMeals);
        return response()->json([
            'dishes' => $clientOwnDietDayMeals
        ], 201);
    }

    public function storeDishChangeRequest(Request $request)
    {
        $validated = $request->validate([
            'dishToChangeId' => 'required|numeric',
            'reason' => 'required|string'
        ]);
        $dishToChangeId = $validated['dishToChangeId'];
        $mealToChange = DietDayMeal::find($dishToChangeId);
        $existingMealChangeRequest = DishChangeRequest::where('diet_day_meal_id',$mealToChange->id)->first();
        $reason = $validated['reason'];
        if ($existingMealChangeRequest) {
            $existingMealChangeRequest->reason = $reason;
            $existingMealChangeRequest->save();
        }
        else {
            DishChangeRequest::create([
                'reason' => $reason,
                'diet_day_meal_id' => $dishToChangeId
            ]);
        }
        return response()->json([
            'status' => 201
        ],201);
    }
}
