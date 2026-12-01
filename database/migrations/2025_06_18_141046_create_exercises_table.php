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
        Schema::create('exercises', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('video_url', 255);
            $table->text('details');
            $table->unsignedInteger('order')->nullable()->default(null);
        });

        Schema::create('test_exercise', function (Blueprint $table) {
            $table->unsignedBigInteger('base_exercise_id');
            $table->unsignedBigInteger('exercise_id');
            $table->foreign('base_exercise_id')->references('id')->on('exercises')->onDelete('cascade');;
            $table->foreign('exercise_id')->references('id')->on('exercises')->onDelete('cascade');
        });

        Schema::create('mistakes', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->text('details');
            $table->string('bad_technique_video_url', 255);
            $table->string('correct_technique_video_url', 255);
            $table->unsignedInteger('order')->nullable()->default(null);
        });

        Schema::create('exercise_mistake', function (Blueprint $table) {
            $table->unsignedBigInteger('exercise_id');
            $table->unsignedBigInteger('mistake_id');
            $table->foreign('exercise_id')->references('id')->on('exercises')->onDelete('cascade');
            $table->foreign('mistake_id')->references('id')->on('mistakes')->onDelete('cascade');
        });

        Schema::create('exercise_test', function (Blueprint $table) {
            $table->unsignedBigInteger('base_exercise_id');
            $table->unsignedBigInteger('exercise_id');
            $table->foreign('base_exercise_id')->references('id')->on('exercises')->onDelete('cascade');
            $table->foreign('exercise_id')->references('id')->on('exercises')->onDelete('cascade');
        });

        Schema::create('types', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
        });

        Schema::create('exercise_type', function (Blueprint $table) {
            $table->unsignedBigInteger('exercise_id');
            $table->unsignedBigInteger('type_id');
            $table->foreign('exercise_id')->references('id')->on('exercises')->onDelete('cascade');
            $table->foreign('type_id')->references('id')->on('types')->onDelete('cascade');
        });

        Schema::create('movement_patterns', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
        });

        Schema::create('exercise_movement_pattern', function (Blueprint $table) {
            $table->unsignedBigInteger('exercise_id')->nullable();
            $table->unsignedBigInteger('movement_pattern_id')->nullable();
            $table->foreign('exercise_id')->references('id')->on('exercises')->onDelete('cascade');;
            $table->foreign('movement_pattern_id')->references('id')->on('movement_patterns')->onDelete('cascade');;
        });

        Schema::create('muscle_groups', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
        });

        Schema::create('exercise_muscle_group', function (Blueprint $table) {
            $table->unsignedBigInteger('exercise_id');
            $table->unsignedBigInteger('muscle_group_id');
            $table->foreign('exercise_id')->references('id')->on('exercises')->onDelete('cascade');
            $table->foreign('muscle_group_id')->references('id')->on('muscle_groups')->onDelete('cascade');
        });

        Schema::create('nervous_loads', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
        });

        Schema::create('exercise_nervous_load', function (Blueprint $table) {
            $table->unsignedBigInteger('exercise_id')->nullable();
            $table->unsignedBigInteger('nervous_load_id')->nullable();
            $table->foreign('exercise_id')->references('id')->on('exercises')->onDelete('cascade');;
            $table->foreign('nervous_load_id')->references('id')->on('nervous_loads')->onDelete('cascade');;
        });

        Schema::create('exercise_secondary_muscle_group', function (Blueprint $table) {
            $table->unsignedBigInteger('exercise_id');
            $table->unsignedBigInteger('muscle_group_id');
            $table->foreign('exercise_id')->references('id')->on('exercises')->onDelete('cascade');;
            $table->foreign('muscle_group_id','fk_secondary_muscle_group_id')->references('id')->on('muscle_groups')->onDelete('cascade');;
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('exercise_secondary_muscle_group');

        Schema::dropIfExists('exercise_nervous_load');
        Schema::dropIfExists('nervous_loads');

        Schema::dropIfExists('exercise_muscle_group');
        Schema::dropIfExists('muscle_groups');

        Schema::dropIfExists('exercise_movement_pattern');
        Schema::dropIfExists('movement_patterns');

        Schema::dropIfExists('exercise_type');
        Schema::dropIfExists('types');

        Schema::dropIfExists('exercise_test');
        Schema::dropIfExists('exercise_mistake');
        Schema::dropIfExists('mistakes');
        Schema::dropIfExists('test_exercise');

        Schema::dropIfExists('exercises');
    }
};
