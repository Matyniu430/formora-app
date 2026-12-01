<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Date;

class CustomerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::first();
        if ($user) {
            Customer::create([
                'id' => 1,
                'user_id' => User::first()->id,
                'date_of_birth' => Date::create(2006,11,12),
                'height_cm' => "190",
                'weight_kg' => "80",
                'chest_cm' => "105",
                'arm_cm' => "35",
                'waist_cm' => "85",
                'hips_cm' => "98",
                'thigh_cm' => "60",
                'body_fat_percentage' => "15",
            ]);
             Customer::create([
                'id' => 2,
                'user_id' => User::all()[1]->id,
                'date_of_birth' => Date::create(2006,11,12),
                'height_cm' => "190",
                'weight_kg' => "80",
                'chest_cm' => "105",
                'arm_cm' => "35",
                'waist_cm' => "85",
                'hips_cm' => "98",
                'thigh_cm' => "60",
                'body_fat_percentage' => "15",
            ]);
             Customer::create([
                'id' => 3,
                'user_id' => User::all()[2]->id,
                'date_of_birth' => Date::create(2006,11,12),
                'height_cm' => "190",
                'weight_kg' => "80",
                'chest_cm' => "105",
                'arm_cm' => "35",
                'waist_cm' => "85",
                'hips_cm' => "98",
                'thigh_cm' => "60",
                'body_fat_percentage' => "15"
            ]);
             Customer::create([
                'id' => 4,
                'user_id' => User::all()[3]->id,
                'date_of_birth' => Date::create(2006,11,12),
                'height_cm' => "190",
                'weight_kg' => "80",
                'chest_cm' => "105",
                'arm_cm' => "35",
                'waist_cm' => "85",
                'hips_cm' => "98",
                'thigh_cm' => "60",
                'body_fat_percentage' => "15",
            ]);
        }
    }
}
