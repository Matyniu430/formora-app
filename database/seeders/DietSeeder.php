<?php

namespace Database\Seeders;

use App\Models\DietCuisine;
use App\Models\DietIntolerance;
use App\Models\DietType;
use Illuminate\Database\Seeder;

class DietSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $spoonacularDietIntolerances = [
            'dairy',
            'egg',
            'gluten',
            'grain',
            'peanut',
            'seafood',
            'sesame',
            'shellfish',
            'soy',
            'sulfite',
            'tree nut',
            'wheat'
        ];

        DietIntolerance::insert(
            collect($spoonacularDietIntolerances)->map(fn($intolerance) => [
                'spoonacular_name' => $intolerance
            ])->toArray()
        );
        $spoonacularCuisines = [
            "african",
            "asian",
            "american",
            "british",
            "cajun",
            "caribbean",
            "chinese",
            "eastern european",
            "european",
            "french",
            "german",
            "greek",
            "indian",
            "irish",
            "italian",
            "japanese",
            "jewish",
            "korean",
            "latin american",
            "mediterranean",
            "mexican",
            "middle eastern",
            "nordic",
            "southern",
            "spanish",
            "thai",
            "vietnamese"
        ];

        DietCuisine::insert(
            collect($spoonacularCuisines)->map(fn($cuisine) => [
                'spoonacular_name' => $cuisine
            ])->toArray()
        );

        $spoonacularDietTypes = [
            'gluten free',
            'ketogenic',
            'vegetarian',
            'vegan',
            'ovo-vegetarian',
            'lacto-vegetarian',
            'pescetarian',
            'paleo',
            'primal',
            'low FODMAP'
        ];

        DietType::insert(
            collect($spoonacularDietTypes)->map(fn($type) => [
                'spoonacular_name' => $type
            ])->toArray()
        );
    }
}
