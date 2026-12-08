<?php

namespace App\Http\Controllers;

use App\Models\Jugador;
use App\Models\Nivel;
use App\Models\Partida;

class ProgresoController extends Controller
{
    public function progreso($codigo)
    {
        // (Leiner) si el codigo no existe responde 404
        $jugador = Jugador::where('codigo', $codigo)->firstOrFail();

        // (Leiner) un jugador puede repetir un nivel, asi que me quedo con lo mejor de cada nivel
        $mejores = Partida::where('jugador_id', $jugador->id)
            ->selectRaw('nivel_id, MAX(estrellas) as estrellas, MAX(puntaje) as puntaje')
            ->groupBy('nivel_id')
            ->get()
            ->keyBy('nivel_id');

        $niveles = [];
        $desbloqueado = true; // (Leiner) el nivel 1 siempre esta abierto

        foreach (Nivel::orderBy('id')->get() as $nivel) {
            $mejor = $mejores->get($nivel->id);
            $estrellas = $mejor ? (int) $mejor->estrellas : 0;

            $niveles[] = [
                'id' => $nivel->id,
                'materia' => $nivel->materia,
                'lenguaje' => $nivel->lenguaje,
                'estrellas' => $estrellas,
                'puntaje' => $mejor ? (int) $mejor->puntaje : 0,
                'desbloqueado' => $desbloqueado,
            ];

            // (Leiner) el siguiente nivel se abre solo si en este gano al menos 1 estrella
            $desbloqueado = $desbloqueado && $estrellas >= 1;
        }

        return response()->json([
            'jugador' => $jugador,
            'niveles' => $niveles,
        ]);
    }
}
