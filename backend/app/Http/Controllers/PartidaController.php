<?php

namespace App\Http\Controllers;

use App\Models\Nivel;
use App\Models\Reto;

class PartidaController extends Controller
{
    public function retosDelNivel($id)
    {
        $nivel = Nivel::findOrFail($id);

        // (Jared) saco 5 al azar para que cada partida no salga igual
        $retos = Reto::where('nivel_id', $nivel->id)
            ->inRandomOrder()
            ->limit(5)
            ->get();

        return response()->json([
            'nivel' => $nivel,
            'retos' => $retos,
        ]);
    }
}