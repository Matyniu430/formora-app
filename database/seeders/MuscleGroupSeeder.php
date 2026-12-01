<?php

namespace Database\Seeders;

use App\Models\MuscleGroup;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class MuscleGroupSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $muscleGroups = [
            "klatka piersiowa",
            "przedni akton barku",
            "tylni akton barku",
            "mięśnie czworogłowe ud",
            "mięśnie dwugłowe ud",
            "łydki",
            "biceps",
            "triceps",
            "mięśnie najszersze grzbietu",
            "mięśnie czworoboczne",
            "mięśnie brzucha",
            "mięsień zębaty przedni",
            "zginacze bioder",
            "grupa kulszowo-goleniowa",
            "pośladkowy wielki",
            "przywodziciele",
            "pośladkowy mały i wielki",
            "zębaty przedni",
            "stożek rotatorów"
        ];

        foreach ($muscleGroups as $name) {
            MuscleGroup::create([
                'name' => $name
            ]);
        }
    }
}
