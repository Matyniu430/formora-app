<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomerQuestionnaire;
use App\Models\CustomerQuestionnaireDietCuisine;
use App\Models\CustomerQuestionnaireDietIntolerance;
use App\Models\CustomerQuestionnaireDietType;
use App\Models\DietCuisine;
use App\Models\DietIntolerance;
use App\Models\DietType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CustomerQuestionnaireController extends Controller
{
    public function index()
    {
        return Inertia::render('customer/questionnaire');
    }

    public function upsert(Request $request)
    {
        $validated = $request->validate([
            'likedFoods' => 'required|string',
            'dislikedFoods' => 'required|string',
            'dailyRoutine' => 'required|string',
            'bodyWeight' => 'required|numeric',
            'cookingLevel' => 'required|numeric',
            'preferredMealCount' => 'required|numeric',
            'intolerances' => 'nullable|string',
            'preferredDietType' => 'nullable|string',
            'preferredCuisines' => 'nullable|string',
            'dietGoal' => 'required|string'
        ]);

        $customerUserId = Auth::id();
        $customerId = Customer::where('user_id', $customerUserId)->pluck('id')->first();
        $likedFoods = $validated['likedFoods'];
        $dislikedFoods = $validated['dislikedFoods'];
        $dailyRoutine = $validated['dailyRoutine'];
        $bodyWeight = (float) $validated['bodyWeight'];
        $cookingLevel = (int) $validated['cookingLevel'];
        $preferredMealCount = (int) $validated['preferredMealCount'];
        $intolerances = isset($validated['intolerances']) ? json_decode($validated['intolerances'], true) : [];
        $preferredDietType = isset($validated['preferredDietType']) ? $validated['preferredDietType'] : null;
        $preferredCuisines = isset($validated['preferredCuisines']) ? json_decode($validated['preferredCuisines'], true) : [];
        $dietGoal = $validated['dietGoal'];

        $questionnaire = CustomerQuestionnaire::updateOrCreate(
            ['customer_id' => $customerId],
            [
                'liked_foods'          => $likedFoods,
                'disliked_foods'       => $dislikedFoods,
                'daily_routine'        => $dailyRoutine,
                'body_weight_kg'       => $bodyWeight,
                'cooking_level'        => $cookingLevel,
                'preferred_meal_count' => $preferredMealCount,
                'diet_goal'            => $dietGoal,
            ]
        );
 
        $questionnaireId = $questionnaire->id;

        if ($intolerances) {
            $dbDietIntoleranceIds = DietIntolerance::whereIn('spoonacular_name', $intolerances)->pluck('id')->toArray();
            foreach ($dbDietIntoleranceIds as $id) {
                CustomerQuestionnaireDietIntolerance::updateOrCreate(
                    [
                        'questionnaire_id' => $questionnaireId,
                        'intolerance_id'   => $id,
                    ],
                    []
                );
            }
        }

        if ($preferredDietType) {
            $dbDietType = DietType::where('spoonacular_name', $preferredDietType)->first();
            CustomerQuestionnaireDietType::updateOrCreate(
                [
                    'questionnaire_id' => $questionnaireId,
                    'type_id'          => $dbDietType->id,
                ],
                []
            );
        }
        if ($preferredCuisines) {
            $dbDietCuisineIds = DietCuisine::whereIn('spoonacular_name', $preferredCuisines)->pluck('id')->toArray();
            foreach ($dbDietCuisineIds as $id) {
                CustomerQuestionnaireDietCuisine::updateOrCreate(
                    [
                        'questionnaire_id' => $questionnaireId,
                        'cuisine_id'       => $id,
                    ],
                    []
                );
            }
        }
        return response()->json([
            'status' => 201
        ]);
    }
}
