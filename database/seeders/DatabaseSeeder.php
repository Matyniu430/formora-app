<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();
        DB::table('mesocycles')->delete();
        DB::table('movement_patterns')->delete();
        DB::table('muscle_groups')->delete();
        DB::table('nervous_loads')->delete();
        DB::table('types')->delete();
        DB::table('customers')->delete();
        DB::table('users')->delete();
        DB::table('days_of_week')->delete();

        User::create([
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => Hash::make('password123'),
            'phone_number' => '514257250',
            'role' => "customer"
        ]);
        User::create([
            'name' => 'John Doe',
            'email' => 'user1@example.com',
            'password' => Hash::make('password123'),
            'phone_number' => '514257250',
            'role' => "customer"
        ]);
        User::create([
            'name' => 'John Doe',
            'email' => 'user2@example.com',
            'password' => Hash::make('password123'),
            'phone_number' => '514257250',
            'role' => "customer"
        ]);
        User::create([
            'name' => 'John Doe',
            'email' => 'user3@example.com',
            'password' => Hash::make('password123'),
            'phone_number' => '514257250',
            'role' => "customer"
        ]);
        User::create([
            'name' => 'Mateusz',
            'email' => 'matyniu@example.com',
            'password' => Hash::make('password123'),
            'phone_number' => '514257250',
            'role' => "admin"
        ]);
        User::create([
            'name' => 'Mateusz',
            'email' => 'jimi@example.com',
            'password' => Hash::make('password123'),
            'phone_number' => '514257250',
            'role' => "admin"
        ]);
        $this->call([
            MesocycleSeeder::class,
            MovementPatternSeeder::class,
            MuscleGroupSeeder::class,
            NervousLoadSeeder::class,
            TypeSeeder::class,
            DietSeeder::class,
            DayOfWeekSeeder::class,
            CustomerSeeder::class
        ]);
    }
}
