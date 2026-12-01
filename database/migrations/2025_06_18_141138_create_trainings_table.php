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
        Schema::create('trainings', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('day_id');
            $table->string('workout_type', 100);
            $table->unsignedBigInteger('customer_id');
            $table->unsignedBigInteger('microcycle_id')->nullable();
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });

        Schema::create('training_goals', function (Blueprint $table) {
            $table->id();
            $table->string('goal', 100);
            $table->unsignedBigInteger('customer_id');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });

        Schema::create('training_day_exercises', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('order');
            $table->unsignedInteger('rpe_scale');
            $table->unsignedInteger('sets_count');
            $table->unsignedInteger('reps_count');
            $table->unsignedInteger('break_length_seconds');
            $table->unsignedBigInteger('exercise_id');
            $table->unsignedBigInteger('training_id');
            $table->foreign('exercise_id')->references('id')->on('exercises')->onDelete('cascade');
            $table->foreign('training_id')->references('id')->on('trainings')->onDelete('cascade');
        });

        Schema::create('own_training_activities', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->unsignedBigInteger('burned_calories');
            $table->unsignedBigInteger('customer_id');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });

        Schema::create('own_training_activity_exhausted_muscle_group', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('own_training_activity_id');
            $table->unsignedBigInteger('muscle_group_id');
            $table->foreign('muscle_group_id', 'ot_aemg_muscle_group_fk')->references('id')->on('muscle_groups')->onDelete('cascade');
            $table->foreign('own_training_activity_id', 'ot_aemg_activity_fk')->references('id')->on('own_training_activities')->onDelete('cascade');
        });

        Schema::create('training_plan_change_requests',function (Blueprint $table) {
            $table->id();
            $table->longText('reason');
            $table->string('new_goal');
            $table->string('new_type');
            $table->unsignedBigInteger('customer_id');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('training_day_exercise');
        Schema::dropIfExists('trainings');
    }
};
