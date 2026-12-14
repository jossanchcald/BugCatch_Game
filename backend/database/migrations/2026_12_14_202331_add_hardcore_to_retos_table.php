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
        Schema::table('retos', function (Blueprint $table) {
            $table->boolean('hardcore')->default(false)->after('nivel_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('retos', function (Blueprint $table) {
            $table->dropColumn('hardcore');
        });
    }
};
