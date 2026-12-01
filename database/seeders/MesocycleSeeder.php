<?php

namespace Database\Seeders;

use App\Models\Mesocycle;
use Illuminate\Database\Seeder;

class MesocycleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $mesocycles = [
            ["index" => 0, "name" => "ogólny"],
            ["index" => 1, "name" => "hipertroficzny"],
            ["index" => 2, "name" => "siłowy"],
            ["index" => 3, "name" => "peak"]
        ];

        foreach ($mesocycles as $m) {
            Mesocycle::create([
                'name' => $m['name'],
                'index' => $m['index']
            ]);
        }
    }
}
