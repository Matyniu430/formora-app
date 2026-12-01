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
        Schema::create('days_of_week', function (Blueprint $table) {
            $table->id();
            $table->integer('index');
            $table->string('name');
        });

        Schema::create('customer_body_analysis', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('customer_id');
            $table->string('old_image_url', 255)->nullable();
            $table->string('new_image_url', 255)->nullable();
            $table->dateTime('upload_date');
            $table->text('analysis')->nullable();
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });

        Schema::create('customer_measurements_analysis',function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('customer_id');
            $table->string('arm_analysis',255);
            $table->string('chest_analysis',255);
            $table->string('thigs_analysis',255);
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('days_of_week');
        Schema::dropIfExists('customer_body_analysis');
    }
};
