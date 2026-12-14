<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reto extends Model
{
    protected $fillable = ['nivel_id', 'hardcore', 'lenguaje', 'codigo', 'linea_error', 'tipo_error', 'explicacion'];

    protected $casts = ['hardcore' => 'boolean'];
}