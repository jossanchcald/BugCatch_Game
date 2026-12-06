<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Nivel extends Model
{
    // (Jared) sin esto Laravel busca la tabla "nivels" en vez de "niveles"
    protected $table = 'niveles';

    protected $fillable = ['materia', 'lenguaje', 'segundos'];
}