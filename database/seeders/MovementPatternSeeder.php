<?php

namespace Database\Seeders;

use App\Models\MovementPattern;
use Illuminate\Database\Seeder;

class MovementPatternSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $movementPatterns = [
            "hip hinge",
            "squat",
            "horizontal push",
            "vertical push",
            "horizontal pull",
            "vertical pull",
            "wykrok",
            "rotacja/antyrotacja"
        ];

        foreach ($movementPatterns as $name) {
            MovementPattern::create([
                'name' => $name
            ]);
        }
    }
}
