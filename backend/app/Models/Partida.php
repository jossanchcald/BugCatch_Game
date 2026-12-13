<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Partida extends Model
{
    protected $fillable = ['jugador_id', 'nivel_id', 'hardcore', 'aciertos', 'tiempo_total', 'puntaje', 'estrellas'];
}