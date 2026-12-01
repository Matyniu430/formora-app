<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('diets', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('customer_id');
            $table->unsignedInteger('hydration_litres');
            $table->string('goal');
            $table->string('type');
            $table->string('protein_g');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });

        Schema::create("diet_days", function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('calories');
            $table->unsignedInteger('meal_count');
            $table->unsignedBigInteger('diet_id');
            $table->unsignedBigInteger('day_id');
            $table->foreign('day_id')->references('id')->on('days_of_week')->onDelete('cascade');
            $table->foreign('diet_id')->references('id')->on('diets')->onDelete('cascade');
        });

        Schema::create("diet_day_meals", function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->unsignedBigInteger('spoonacular_id');
            $table->unsignedBigInteger('diet_day_id');
            $table->string('image_url');
            $table->unsignedInteger('calories');
            $table->string('carbohydrates', 4);
            $table->string('protein', 4);
            $table->string('fat', 4);
            $table->unsignedInteger('preparation_time_minutes');
            $table->unsignedInteger('order');
            $table->foreign('diet_day_id')->references('id')->on('diet_days')->onDelete('cascade');
        });

        Schema::create('recipes', function (Blueprint $table) {
            $table->id();
            $table->longText('instructions');
            $table->unsignedBigInteger('diet_day_meal_id');
            $table->foreign('diet_day_meal_id')->references('id')->on('diet_day_meals')->onDelete('cascade');
        });

        Schema::create('recipe_ingredients', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('required_amount');
            $table->unsignedBigInteger('recipe_id');
            $table->foreign('recipe_id')->references('id')->on('recipes')->onDelete('cascade');
        });

        Schema::create('diet_change_requests', function (Blueprint $table) {
            $table->id();
            $table->longText('reason');
            $table->string('new_goal');
            $table->string('new_type');
            $table->unsignedBigInteger('customer_id');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });

        Schema::create('own_diet_day_meals', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->unsignedInteger('calories');
            $table->unsignedInteger('carbohydrates');
            $table->unsignedInteger('protein');
            $table->unsignedInteger('fat');
            $table->unsignedBigInteger('customer_id');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });
        
        Schema::create('dish_change_requests',function (Blueprint $table) {
            $table->id();
            $table->longText('reason');
            $table->unsignedBigInteger('diet_day_meal_id');
            $table->foreign('diet_day_meal_id')->references('id')->on('diet_day_meals')->onDelete('cascade');
        });

        Schema::create('diet_intolerances',function (Blueprint $table) {
            $table->id();
            $table->string('spoonacular_name');
        });

        Schema::create('diet_types',function (Blueprint $table) {
            $table->id();
            $table->string('spoonacular_name');
        });

        Schema::create('diet_cuisines',function (Blueprint $table) {
            $table->id();
            $table->string('spoonacular_name');
        });

        Schema::create('customer_questionnaire_diet_intolerance', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('questionnaire_id');
            $table->unsignedBigInteger('intolerance_id');
            $table->foreign('questionnaire_id')->references('id')->on('customer_questionnaires')->onDelete('cascade');
            $table->foreign('intolerance_id')->references('id')->on('diet_intolerances')->onDelete('cascade');
        });

        Schema::create('customer_questionnaire_diet_type', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('questionnaire_id');
            $table->unsignedBigInteger('type_id');
            $table->foreign('questionnaire_id')->references('id')->on('customer_questionnaires')->onDelete('cascade');
            $table->foreign('type_id')->references('id')->on('diet_types')->onDelete('cascade');
        });

        Schema::create('customer_questionnaire_diet_cuisine', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('questionnaire_id');
            $table->unsignedBigInteger('cuisine_id');
            $table->foreign('questionnaire_id')->references('id')->on('customer_questionnaires')->onDelete('cascade');
            $table->foreign('cuisine_id')->references('id')->on('diet_cuisines')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recipe_ingredients');
        Schema::dropIfExists('ingredients');
        Schema::dropIfExists('diet_day_meals');
        Schema::dropIfExists('recipes');
        Schema::dropIfExists('diet_days');
        Schema::dropIfExists('diets');
    }
};
