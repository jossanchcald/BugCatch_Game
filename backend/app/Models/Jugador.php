<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Jugador extends Model
{
    // (Jared) mismo caso que Nivel, Laravel buscaria "jugadors"
    protected $table = 'jugadores';

    protected $fillable = ['apodo', 'codigo'];

    // (Jared) sin espacios ni / para que el codigo se pueda escribir en el inicio y vaya bien en la url de progreso
    public const FORMATO_APODO = '/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ_.\-]+$/u';

    public static function crearConApodo(string $apodo): self
    {
        // (Jared) repito hasta encontrar un codigo libre, asi dos con el mismo apodo no chocan
        do {
            $codigo = $apodo . '#' . sprintf('%04d', rand(0, 9999));
        } while (self::where('codigo', $codigo)->exists());

        return self::create([
            'apodo' => $apodo,
            'codigo' => $codigo,
        ]);
    }
}