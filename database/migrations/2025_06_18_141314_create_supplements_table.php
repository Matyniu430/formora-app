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
        Schema::create('supplements', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('image_url', 255)->nullable();
            $table->text('effects');
            $table->string('apply_time',100);
            $table->string('how_to_use',100);
            $table->string('dosage', 100);
        });

        Schema::create('customer_supplements', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('supplement_id');
            $table->unsignedBigInteger('customer_id');
            $table->foreign('supplement_id')->references('id')->on('supplements')->onDelete('cascade');
            $table->foreign('customer_id')->references('id')->on('customers')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customer_supplements');
        Schema::dropIfExists('supplements');
    }
};
