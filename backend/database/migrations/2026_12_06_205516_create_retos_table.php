<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('retos', function (Blueprint $table) {
            $table->id();
            // (Jared) le paso el nombre de la tabla porque Laravel buscaria "nivels"
            $table->foreignId('nivel_id')->constrained('niveles');
            $table->string('lenguaje');
            $table->text('codigo');
            $table->integer('linea_error');
            $table->string('tipo_error');
            $table->string('explicacion', 300);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('retos');
    }
};