<?php

namespace App\Http\Controllers\Admin;

use App\Helpers\DietHelpers;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Diets\DietUpsertRequest;
use App\Models\Customer;
use App\Models\DayOfWeek;
use App\Models\Diet;
use App\Models\DietChangeRequest;
use App\Models\DietDay;
use App\Models\DietDayMeal;
use App\Models\DishChangeRequest;
use App\Models\Recipe;
use App\Models\RecipeIngredient;
use GuzzleHttp\Client as GuzzleHttpClient;
use Illuminate\Http\Request;
use Inertia\Inertia;
use OpenAPI\Client;

class AdminDietsController extends Controller
{
    protected $spoonacularRecipesApiInstance;
    protected $dietHelpers;
    protected $helpers;

    public function __construct()
    {
        $spoonacularConfig = Client\Configuration::getDefaultConfiguration()->setApiKey('x-api-key', 'fdc3b6de42904473b0ce2b6047e2ff55');
        $this->spoonacularRecipesApiInstance = new Client\Api\RecipesApi(
            new GuzzleHttpClient(),
            $spoonacularConfig
        );
        $this->dietHelpers = new DietHelpers();
        $this->helpers = new class($this->dietHelpers) {
            private $dietHelpers;

            public function __construct($dietHelpers)
            {
                $this->dietHelpers = $dietHelpers;
            }

            function storeDayMeal($dayMeal, $dbDietDayId)
            {
                $dietDayMeal = DietDayMeal::create([
                    'name' => $dayMeal['name'],
                    'spoonacular_id' => $dayMeal['spoonacularId'],
                    'diet_day_id' => $dbDietDayId,
                    'image_url' => $dayMeal['imageUrl'],
                    'calories' => $dayMeal['calories'],
                    'carbohydrates' => $dayMeal['carbohydrates'],
                    'protein' => $dayMeal['protein'],
                    'fat' => $dayMeal['fat'],
                    'preparation_time_minutes' => $dayMeal['preparationTime'],
                    'order' => $dayMeal['index']
                ]);
                $recipe = Recipe::create([
                    'instructions' => $dayMeal['recipe']['instructions'],
                    'diet_day_meal_id' => $dietDayMeal->id
                ]);
                $ingredients = $dayMeal['recipe']['ingredients'];
                foreach ($ingredients as $ingredient) {
                    RecipeIngredient::create([
                        'name' => $ingredient['name'],
                        'required_amount' => $ingredient['requiredAmount'],
                        'recipe_id' => $recipe->id
                    ]);
                }
            }
            function getUpsertResponseData($customerId)
            {
                $diet = Diet::where('customer_id', $customerId)->with('dietDays.meals.recipe.ingredients')->first();
                $dietDays = $diet->dietDays;
                $dietType = $diet->type;
                $dietGoal = $diet->goal;
                $dietData = $this->dietHelpers->getDietData($dietDays);
                return [
                    'customerId' => (int) $customerId,
                    'diet' => [
                        ...$dietData,
                        'type' => $dietType,
                        'goal' => $dietGoal
                    ]
                ];
            }
        };
    }

    public function index()
    {
        return Inertia::render('admin/supplements');
    }

    public function store(DietUpsertRequest $request)
    {
        $validated = $request->validated();
        $helpers = $this->helpers;
        $meals = json_decode($validated['meals'], true);
        $dietDays = json_decode($validated['dietDays'], true);
        $customerId = $validated['customerId'];
        $dietGoal = $validated['dietGoal'];
        $dietType = $validated['dietType'];
        $dietHydration = $validated['dietHydration'];
        $dietProteinIntake = $validated['dietProteinIntake'];
        $diet = Diet::create([
            'customer_id' => $customerId,
            'goal' => $dietGoal,
            'hydration_litres' => $dietHydration,
            'protein_g' => $dietProteinIntake,
            'type' => $dietType
        ]);
        foreach ($dietDays as $dietDay) {
            $dayMeals = array_filter($meals, function ($m) use ($dietDay) {
                return $m['dayIndex'] === $dietDay['index'];
            });
            $dayId = DayOfWeek::where('index', $dietDay['index'])->first()->id;
            $dbDietDay = DietDay::create([
                'calories' => $dietDay['calories'],
                'meal_count' => $dietDay['mealCount'],
                'day_id' => $dayId,
                'diet_id' => $diet->id
            ]);
            foreach ($dayMeals as $dayMeal) {
                $helpers->storeDayMeal($dayMeal, $dbDietDay->id);
            }
        }
        return response()->json($helpers->getUpsertResponseData($customerId), 200);
    }

    public function update(DietUpsertRequest $request)
    {
        $validated = $request->validated();
        $meals = json_decode($validated['meals'], true);
        $dietDays = json_decode($validated['dietDays'], true);
        $customerId = $validated['customerId'];
        $dietGoal = $validated['dietGoal'];
        $dietType = $validated['dietType'];
        $dietHydration = $validated['dietHydration'];
        $dietProteinIntake = $validated['dietProteinIntake'];
        $diet = Diet::where('customer_id', $customerId)->with('dietDays.meals.recipe')->first();
        $helpers = $this->helpers;
        $diet->goal = $dietGoal;
        $diet->type = $dietType;
        $diet->hydration_litres = $dietHydration;
        $diet->protein_g = $dietProteinIntake;
        $diet->save();
        foreach ($dietDays as $dietDay) {
            $dayId = DayOfWeek::where('index', $dietDay['index'])->first()->id;
            $dbDietDay = $diet->dietDays->where('day_id', $dayId)->first();
            $dbDietDay->calories = $dietDay['calories'];
            $dbDietDay->meal_count = $dietDay['mealCount'];
            $dayMeals = array_filter($meals, function ($m) use ($dietDay) {
                return $m['dayIndex'] === $dietDay['index'];
            });
            $dayMealsIndexes = array_column($dayMeals, 'index');
            $dbDayMeals = $dbDietDay->meals;
            $dbDayMealsIndexes = array_column($dbDayMeals->toArray(), 'order');
            foreach ($dbDayMealsIndexes as $dbDayMealIndex) {
                $dbDayMeal = $dbDayMeals->where('order', $dbDayMealIndex)->first();
                if (!in_array($dbDayMealIndex, $dayMealsIndexes)) {
                    $dbDayMeal->delete();
                } else {
                    $dayMealInput = collect($dayMeals)
                        ->firstWhere('index', $dbDayMealIndex);
                    if ($dayMealInput['spoonacularId'] !== $dbDayMeal->spoonacular_id) {
                        $dbDayMeal->delete();
                        $helpers->storeDayMeal($dayMealInput, $dbDietDay->id);
                    };
                }
            }
            foreach ($dayMealsIndexes as $dayMealIndex) {
                if (!in_array($dayMealIndex, $dbDayMealsIndexes)) {
                    $dayMealToAdd = collect($dayMeals)->firstWhere('index', $dayMealIndex);
                    $helpers->storeDayMeal($dayMealToAdd, $dbDietDay->id);
                }
            }
        }

        return response()->json($helpers->getUpsertResponseData($customerId), 200);
    }

    public function get(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|numeric'
        ]);
        $recipeApi = $this->spoonacularRecipesApiInstance;
        $dishResult = $recipeApi->getRecipeInformation($validated['id'], true);
        $dish = json_decode(json_encode($dishResult), true);
        $dishNutritionResult = $recipeApi->getRecipeNutritionWidgetByID($dish['id']);
        $dishNutrition = json_decode(json_encode($dishNutritionResult), true);
        $ingredients = [];

        foreach ($dish['extendedIngredients'] as $ingredient) {
            $metricMeasures = $ingredient['measures']['metric'];
            $unitLongName = $metricMeasures['unitLong'];
            $unitLongName = strlen($unitLongName) > 0 ? " $unitLongName" : '';
            $amount = $metricMeasures['amount'];
            $ingredients[] = [
                'name' => $ingredient['originalName'],
                'requiredAmount' => (float)number_format($amount, 1) . $unitLongName
            ];
        }
        function getFullRecipeNutritionValue($str, $servings)
        {
            preg_match('/([\d.]+)/', $str, $matches);
            $number = isset($matches[1]) ? (float)$matches[1] : 0;
            $unit = trim(str_replace($matches[1], '', $str));
            $total = $number * $servings;
            return rtrim(rtrim(number_format($total, 1, '.', ''), '0'), '.') . $unit;
        }

        $clientDish = [
            'heading' => $dish['title'],
            'id' => $dish['id'],
            'imageUrl' => $dish['image'],
            'calories' => (int) $dishNutrition['calories'],
            'carbohydrates' => $dishNutrition['carbs'],
            'fat' => $dishNutrition['fat'],
            'preparationTime' => $dish['readyInMinutes'],
            'protein' => $dishNutrition['protein'],
            'recipe' => [
                'ingredients' => $ingredients,
                'instructions' => strip_tags($dish['instructions'])
            ]
        ];

        return response()->json([
            'dish' => $clientDish
        ], 200);
    }

    public function all(Request $request)
    {
        $validated = $request->validate([
            'query' => "nullable|string",
            'limit' => "required|numeric",
            'diet_type' => "nullable|string",
            'intolerances' => "nullable|array",
            'equipment' => "nullable|array",
            'include_ingredients' => "nullable|array",
            'exclude_ingredients' => "nullable|array",
            'type' => 'nullable|string',
            'max_preperation_time' => 'nullable|numeric',
            'min_carbs' => 'nullable|numeric',
            'max_carbs' => 'nullable|numeric',
            'min_protein' => 'nullable|numeric',
            'max_protein' => 'nullable|numeric',
            'min_calories' => 'nullable|numeric',
            'max_calories' => 'nullable|numeric',
            'min_fat' => 'nullable|numeric',
            'max_fat' => 'nullable|numeric',
            'min_alcohol' => 'nullable|numeric',
            'max_alcohol' => 'nullable|numeric',
            'min_caffeine' => 'nullable|numeric',
            'max_caffeine' => 'nullable|numeric',
            'min_copper' => 'nullable|numeric',
            'max_copper' => 'nullable|numeric',
            'min_calcium' => 'nullable|numeric',
            'max_calcium' => 'nullable|numeric',
            'min_choline' => 'nullable|numeric',
            'max_choline' => 'nullable|numeric',
            'min_cholesterol' => 'nullable|numeric',
            'max_cholesterol' => 'nullable|numeric',
            'min_fluoride' => 'nullable|numeric',
            'max_fluoride' => 'nullable|numeric',
            'min_saturated_fat' => 'nullable|numeric',
            'max_saturated_fat' => 'nullable|numeric',
            'min_vitamin_a' => 'nullable|numeric',
            'max_vitamin_a' => 'nullable|numeric',
            'min_vitamin_c' => 'nullable|numeric',
            'max_vitamin_c' => 'nullable|numeric',
            'min_vitamin_d' => 'nullable|numeric',
            'max_vitamin_d' => 'nullable|numeric',
            'min_vitamin_e' => 'nullable|numeric',
            'max_vitamin_e' => 'nullable|numeric',
            'min_vitamin_k' => 'nullable|numeric',
            'max_vitamin_k' => 'nullable|numeric',
            'min_vitamin_b1' => 'nullable|numeric',
            'max_vitamin_b1' => 'nullable|numeric',
            'min_vitamin_b2' => 'nullable|numeric',
            'max_vitamin_b2' => 'nullable|numeric',
            'min_vitamin_b5' => 'nullable|numeric',
            'max_vitamin_b5' => 'nullable|numeric',
            'min_vitamin_b3' => 'nullable|numeric',
            'max_vitamin_b3' => 'nullable|numeric',
            'min_vitamin_b6' => 'nullable|numeric',
            'max_vitamin_b6' => 'nullable|numeric',
            'min_vitamin_b12' => 'nullable|numeric',
            'max_vitamin_b12' => 'nullable|numeric',
            'min_fiber' => 'nullable|numeric',
            'max_fiber' => 'nullable|numeric',
            'min_folate' => 'nullable|numeric',
            'max_folate' => 'nullable|numeric',
            'min_folic_acid' => 'nullable|numeric',
            'max_folic_acid' => 'nullable|numeric',
            'min_iodine' => 'nullable|numeric',
            'max_iodine' => 'nullable|numeric',
            'min_iron' => 'nullable|numeric',
            'max_iron' => 'nullable|numeric',
            'min_magnesium' => 'nullable|numeric',
            'max_magnesium' => 'nullable|numeric',
            'min_manganese' => 'nullable|numeric',
            'max_manganese' => 'nullable|numeric',
            'min_phosphorus' => 'nullable|numeric',
            'max_phosphorus' => 'nullable|numeric',
            'min_potassium' => 'nullable|numeric',
            'max_potassium' => 'nullable|numeric',
            'min_selenium' => 'nullable|numeric',
            'max_selenium' => 'nullable|numeric',
            'min_sodium' => 'nullable|numeric',
            'max_sodium' => 'nullable|numeric',
            'min_sugar' => 'nullable|numeric',
            'max_sugar' => 'nullable|numeric',
            'min_zinc' => 'nullable|numeric',
            'max_zinc' => 'nullable|numeric',
            'number' => 'nullable|integer',
        ]);
        $responseDishes = [];
        $data = $this->spoonacularRecipesApiInstance->searchRecipes(
            query: $validated['query'] ?? '',
            number: $validated['limit'] ?? 10,
            diet: $validated['diet_type'] ?? null,
            intolerances: $validated['intolerances'] ?? null,
            equipment: $validated['equipment'] ?? null,
            include_ingredients: $validated['include_ingredients'] ?? null,
            exclude_ingredients: $validated['exclude_ingredients'] ?? null,
            type: $validated['type'] ?? null,
            max_ready_time: $validated['max_preperation_time'] ?? null,
            min_carbs: $validated['min_carbs'] ?? null,
            max_carbs: $validated['max_carbs'] ?? null,
            min_protein: $validated['min_protein'] ?? null,
            max_protein: $validated['max_protein'] ?? null,
            min_calories: $validated['min_calories'] ?? null,
            max_calories: $validated['max_calories'] ?? null,
            min_fat: $validated['min_fat'] ?? null,
            max_fat: $validated['max_fat'] ?? null,
            min_alcohol: $validated['min_alcohol'] ?? null,
            max_alcohol: $validated['max_alcohol'] ?? null,
            min_caffeine: $validated['min_caffeine'] ?? null,
            max_caffeine: $validated['max_caffeine'] ?? null,
            min_copper: $validated['min_copper'] ?? null,
            max_copper: $validated['max_copper'] ?? null,
            min_calcium: $validated['min_calcium'] ?? null,
            max_calcium: $validated['max_calcium'] ?? null,
            min_choline: $validated['min_choline'] ?? null,
            max_choline: $validated['max_choline'] ?? null,
            min_cholesterol: $validated['min_cholesterol'] ?? null,
            max_cholesterol: $validated['max_cholesterol'] ?? null,
            min_fluoride: $validated['min_fluoride'] ?? null,
            max_fluoride: $validated['max_fluoride'] ?? null,
            min_saturated_fat: $validated['min_saturated_fat'] ?? null,
            max_saturated_fat: $validated['max_saturated_fat'] ?? null,
            min_vitamin_a: $validated['min_vitamin_a'] ?? null,
            max_vitamin_a: $validated['max_vitamin_a'] ?? null,
            min_vitamin_c: $validated['min_vitamin_c'] ?? null,
            max_vitamin_c: $validated['max_vitamin_c'] ?? null,
            min_vitamin_d: $validated['min_vitamin_d'] ?? null,
            max_vitamin_d: $validated['max_vitamin_d'] ?? null,
            min_vitamin_e: $validated['min_vitamin_e'] ?? null,
            max_vitamin_e: $validated['max_vitamin_e'] ?? null,
            min_vitamin_k: $validated['min_vitamin_k'] ?? null,
            max_vitamin_k: $validated['max_vitamin_k'] ?? null,
            min_vitamin_b1: $validated['min_vitamin_b1'] ?? null,
            max_vitamin_b1: $validated['max_vitamin_b1'] ?? null,
            min_vitamin_b2: $validated['min_vitamin_b2'] ?? null,
            max_vitamin_b2: $validated['max_vitamin_b2'] ?? null,
            min_vitamin_b3: $validated['min_vitamin_b3'] ?? null,
            max_vitamin_b3: $validated['max_vitamin_b3'] ?? null,
            min_vitamin_b5: $validated['min_vitamin_b5'] ?? null,
            max_vitamin_b5: $validated['max_vitamin_b5'] ?? null,
            min_vitamin_b6: $validated['min_vitamin_b6'] ?? null,
            max_vitamin_b6: $validated['max_vitamin_b6'] ?? null,
            min_vitamin_b12: $validated['min_vitamin_b12'] ?? null,
            max_vitamin_b12: $validated['max_vitamin_b12'] ?? null,
            min_fiber: $validated['min_fiber'] ?? null,
            max_fiber: $validated['max_fiber'] ?? null,
            min_folate: $validated['min_folate'] ?? null,
            max_folate: $validated['max_folate'] ?? null,
            min_folic_acid: $validated['min_folic_acid'] ?? null,
            max_folic_acid: $validated['max_folic_acid'] ?? null,
            min_iodine: $validated['min_iodine'] ?? null,
            max_iodine: $validated['max_iodine'] ?? null,
            min_iron: $validated['min_iron'] ?? null,
            max_iron: $validated['max_iron'] ?? null,
            min_magnesium: $validated['min_magnesium'] ?? null,
            max_magnesium: $validated['max_magnesium'] ?? null,
            min_manganese: $validated['min_manganese'] ?? null,
            max_manganese: $validated['max_manganese'] ?? null,
            min_phosphorus: $validated['min_phosphorus'] ?? null,
            max_phosphorus: $validated['max_phosphorus'] ?? null,
            min_potassium: $validated['min_potassium'] ?? null,
            max_potassium: $validated['max_potassium'] ?? null,
            min_selenium: $validated['min_selenium'] ?? null,
            max_selenium: $validated['max_selenium'] ?? null,
            min_sodium: $validated['min_sodium'] ?? null,
            max_sodium: $validated['max_sodium'] ?? null,
            min_sugar: $validated['min_sugar'] ?? null,
            max_sugar: $validated['max_sugar'] ?? null,
            min_zinc: $validated['min_zinc'] ?? null,
            max_zinc: $validated['max_zinc'] ?? null,
        );
        $results = $data->getResults();
        foreach ($results as $result) {
            $responseDishes[] = [
                'id' => $result->getId(),
                'heading' => $result->getTitle()
            ];
        };
        return response([
            'items' => $responseDishes
        ]);
    }

    public function deleteDietChangeRequest(DietChangeRequest $request) {
        $request->delete();
        return response(null,200);
    }

    public function deleteDishChangeRequests(Request $request) {
        $requestIds = $request->query('request_ids');
        DishChangeRequest::whereIn('id', $requestIds)->get()->each->delete();
        return response(null,200); 

    }
}
