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
        Schema::create('periodizations', function (Blueprint $table) {
            $table->id();
            $table->string('type', 100);
            $table->date('start_date');
            $table->boolean('has_muscle_imbalance');
            $table->date('end_date');
            $table->unsignedBigInteger('customer_id');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });

        Schema::create('mesocycles', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('index');
            $table->string('name', 100);
        });

        Schema::create('periodization_mesocycles', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('periodization_id');
            $table->unsignedBigInteger('mesocycle_id');
            $table->integer('duration_weeks')->nullable();
            $table->integer('duration_days')->nullable();
            $table->integer('order');
            $table->foreign('periodization_id')->references('id')->on('periodizations')->onDelete('cascade');
            $table->foreign('mesocycle_id')->references('id')->on('mesocycles')->onDelete('cascade');
        });

        Schema::create('periodization_mesocycle_microcycles', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('periodization_id');
            $table->unsignedBigInteger('periodization_mesocycle_id');
            $table->integer('order');
            $table->foreign('periodization_id')->references('id')->on('periodizations')->onDelete('cascade');
            $table->foreign('periodization_mesocycle_id', 'fk_mesocycle_id')->references('id')->on('periodization_mesocycles')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('periodization_mesocycle_microcycle');
        Schema::dropIfExists('periodization_mesocycles');
        Schema::dropIfExists('mesocycles');
        Schema::dropIfExists('periodizations');
    }
};
