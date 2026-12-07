<?php

namespace App\Http\Controllers;

use App\Models\Jugador;
use App\Models\Nivel;
use App\Models\Partida;
use App\Models\Reto;
use Illuminate\Http\Request;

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

    public function guardar(Request $request)
    {
        $datos = $request->validate([
            'codigo' => 'nullable|string|exists:jugadores,codigo',
            'apodo' => 'required_without:codigo|string|max:30',
            'nivel_id' => 'required|integer|exists:niveles,id',
            'aciertos' => 'required|integer|min:0|max:5',
            'tiempo_total' => 'required|integer|min:0',
            'puntaje' => 'required|integer|min:0|max:800',
        ]);

        if (isset($datos['codigo'])) {
            $jugador = Jugador::where('codigo', $datos['codigo'])->first();
        } else {
            // (Jared) repito hasta encontrar un codigo libre, asi dos con el mismo apodo no chocan
            do {
                $codigo = $datos['apodo'] . '#' . sprintf('%04d', rand(0, 9999));
            } while (Jugador::where('codigo', $codigo)->exists());

            $jugador = Jugador::create([
                'apodo' => $datos['apodo'],
                'codigo' => $codigo,
            ]);
        }

        // (Jared) las estrellas las calculo aqui y no las recibo, para que no se puedan inventar
        $estrellas = max(0, $datos['aciertos'] - 2);

        $partida = Partida::create([
            'jugador_id' => $jugador->id,
            'nivel_id' => $datos['nivel_id'],
            'aciertos' => $datos['aciertos'],
            'tiempo_total' => $datos['tiempo_total'],
            'puntaje' => $datos['puntaje'],
            'estrellas' => $estrellas,
        ]);

        return response()->json([
            'jugador' => $jugador,
            'partida' => $partida,
        ], 201);
    }
}