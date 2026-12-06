<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Jugador extends Model
{
    // (Jared) mismo caso que Nivel, Laravel buscaria "jugadors"
    protected $table = 'jugadores';

    protected $fillable = ['apodo', 'codigo'];
}