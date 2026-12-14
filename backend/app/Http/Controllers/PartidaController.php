<?php

namespace App\Http\Controllers;

use App\Models\Jugador;
use App\Models\Nivel;
use App\Models\Partida;
use App\Models\Reto;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class PartidaController extends Controller
{
    public function retosDelNivel(Request $request, $id)
    {
        $request->validate(['modo' => 'nullable|in:normal,hardcore']);

        $nivel = Nivel::findOrFail($id);
        $hardcore = $request->query('modo') === 'hardcore';

        // (Jared) saco 5 al azar del modo elegido para que cada partida no salga igual
        $retos = Reto::where('nivel_id', $nivel->id)
            ->where('hardcore', $hardcore)
            ->inRandomOrder()
            ->limit(5)
            ->get();

        // (Jared) si el nivel aun no tiene 5 retos en este modo no deja empezar la partida porque no tendría lógica
        if ($retos->count() < 5) {
            return response()->json([
                'message' => 'Este nivel todavía no tiene suficientes retos en este modo.',
            ], 422);
        }

        return response()->json([
            'nivel' => $nivel,
            'modo' => $hardcore ? 'hardcore' : 'normal',
            // (Jared) en hardcore hay 10 segundos menos por reto
            'segundos' => $hardcore ? $nivel->segundos - 10 : $nivel->segundos,
            'retos' => $retos,
        ]);
    }

    public function guardar(Request $request)
    {
        $datos = $request->validate([
            'codigo' => 'nullable|string|exists:jugadores,codigo',
            'apodo' => 'required_without:codigo|string|max:30',
            'nivel_id' => 'required|integer|exists:niveles,id',
            'hardcore' => 'sometimes|boolean',
            'aciertos' => 'required|integer|min:0|max:5',
            'tiempo_total' => 'required|integer|min:0',
            'puntaje' => 'required|integer|min:0',
        ]);

        $hardcore = $request->boolean('hardcore');
        $nivel = Nivel::find($datos['nivel_id']);

        // (Jared) calculo el puntaje maximo posible en este nivel para rechazar puntajes inventados mas que todo para prevenir vulneravilidades
        // (Jared) depende del tiempo por reto del nivel, porque los segundos que sobran tambien dan puntos
        $segundos = $hardcore ? $nivel->segundos - 10 : $nivel->segundos;
        $maximo = 850 + 5 * $segundos + ($hardcore ? 0 : 10);

        if ($datos['puntaje'] > $maximo) {
            throw ValidationException::withMessages([
                'puntaje' => "El puntaje no puede ser mayor que $maximo en este nivel.",
            ]);
        }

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

        $partida = Partida::create([
            'jugador_id' => $jugador->id,
            'nivel_id' => $datos['nivel_id'],
            'hardcore' => $hardcore,
            'aciertos' => $datos['aciertos'],
            'tiempo_total' => $datos['tiempo_total'],
            'puntaje' => $datos['puntaje'],
            'estrellas' => $this->estrellas($datos['aciertos'], $datos['puntaje'], $hardcore),
        ]);

        return response()->json([
            'jugador' => $jugador,
            'partida' => $partida,
        ], 201);
    }

    private function estrellas($aciertos, $puntaje, $hardcore)
    {
        // (Jared) en el modo hardcore no hay estrellas y con menos de 3 aciertos es gameover por los corazones
        if ($hardcore || $aciertos < 3) {
            return 0;
        }

        if ($puntaje >= 750) {
            return 3;
        }

        if ($puntaje >= 500) {
            return 2;
        }

        return 1;
    }
}