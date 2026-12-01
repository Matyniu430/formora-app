<?php

namespace App\Helpers;

use App\Models\DayOfWeek;

class DietHelpers
{
    public function getDietData($dietDays)
    {
        $searchBarDishes = [];
        $indexedSearchBarDishes = [];
        $dietDaysIndexes = [];
        $mealChangeRequests = [];
        foreach ($dietDays as $dietDay) {
            $dayIndex = DayOfWeek::where('id', $dietDay->day_id)->first()->index;
            $dayMeals = $dietDay->meals;
            $dietDaysIndexes[] = [
                'dayIndex' => $dayIndex,
                'value' => count($dayMeals)
            ];
            foreach ($dayMeals as $dayMeal) {
                $recipe = $dayMeal->recipe;
                $changeRequest = $dayMeal->changeRequest;
                if ($changeRequest) {
                    $mealChangeRequests[] = [
                        'id' => $changeRequest->id,
                        'name' => $dayMeal->name,
                        'reason' => $changeRequest->reason,
                        'dayIndex' => $dayIndex,
                        'index' => $dayMeal->order
                    ];
                }
                $ingredients = [];
                foreach ($recipe->ingredients as $ingredient) {
                    $ingredients[] = [
                        'name' => $ingredient->name,
                        'requiredAmount' => $ingredient->required_amount
                    ];
                }
                $dish = [
                    'heading' => $dayMeal->name,
                    'id' => $dayMeal->spoonacular_id,
                    'isFullyFetched' => true,
                    'preparationTime' => $dayMeal->preparation_time_minutes,
                    'imageUrl' => $dayMeal->image_url,
                    'calories' => $dayMeal->calories,
                    'carbohydrates' => $dayMeal->carbohydrates,
                    'protein' => $dayMeal->protein,
                    'fat' => $dayMeal->fat,
                    'recipe' => [
                        'instructions' => $recipe->instructions,
                        'ingredients' => $ingredients
                    ]
                ];
                $searchBarDishesIds = array_map(function ($item) {
                    return $item['dish']['id'];
                }, $searchBarDishes);
                if (!in_array($dish['id'], $searchBarDishesIds)) {
                    $searchBarDishes[] = [
                        'dish' => $dish
                    ];
                }
                $indexedSearchBarDishes[] = [
                    'dish' => $dish,
                    'dayIndex' => $dayIndex,
                    'index' => $dayMeal->order
                ];
            }
        }
        $diet = [
            'searchBarAddedDishes' => $searchBarDishes,
            'indexedSearchBarAddedDishes' => $indexedSearchBarDishes,
            'dayDishesAmountIndexes' => $dietDaysIndexes,
            'mealChangeRequests' => $mealChangeRequests
        ];
        return $diet;
    }
}
