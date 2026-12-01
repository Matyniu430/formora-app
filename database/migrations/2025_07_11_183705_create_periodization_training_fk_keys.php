<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('trainings', function (Blueprint $table) {
            $table->foreign('microcycle_id')
                  ->references('id')->on('periodization_mesocycle_microcycles')
                  ->onDelete('cascade');
        });

    }

    public function down(): void
    {
        Schema::table('trainings', function (Blueprint $table) {
            $table->dropForeign(['periodization_id']);
        });
    }
};
