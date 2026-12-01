<?php

namespace Database\Seeders;

use App\Models\DayOfWeek;
use Illuminate\Database\Seeder;

class DayOfWeekSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $daysOfWeek = [
            ['index' => 0, 'name' => 'poniedziałek'],
            ['index' => 1, 'name' => 'wtorek'],
            ['index' => 2, 'name' => 'środa'],
            ['index' => 3, 'name' => 'czwartek'],
            ['index' => 4, 'name' => 'piątek'],
            ['index' => 5, 'name' => 'sobota'],
            ['index' => 6, 'name' => 'niedziela'],
        ];

        foreach ($daysOfWeek as $day) {
            DayOfWeek::create([
                'index' => $day['index'],
                'name' => $day['name']
            ]);
        }
    }
}
