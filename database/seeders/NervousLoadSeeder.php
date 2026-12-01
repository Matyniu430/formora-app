<?php

namespace Database\Seeders;

use App\Models\NervousLoad;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class NervousLoadSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $nervousLoads = [
            'niskie',
            'średnie',
            'wysokie'
        ];

        foreach ($nervousLoads as $name) {
            NervousLoad::create([
                'name' => $name
            ]);
        }
    }
}
