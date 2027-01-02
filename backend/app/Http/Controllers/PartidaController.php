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
    // (Jared) las reglas del juego en un solo lugar, el frontend usa los mismos valores
    private const RETOS_POR_PARTIDA = 5;
    private const SEGUNDOS_MENOS_HARDCORE = 10;
    private const SEGUNDOS_EMERGENCIA = 10;
    private const ACIERTOS_PARA_PASAR = 3;
    private const PUNTAJE_DOS_ESTRELLAS = 500;
    private const PUNTAJE_TRES_ESTRELLAS = 750;
    // (Jared) 100 + 150 + 200 + 200 + 200: los 5 aciertos seguidos con la racha x1, x1.5 y x2
    private const PUNTOS_MAXIMOS_SIN_TIEMPO = 850;

    public function retosDelNivel(Request $request, $id)
    {
        $request->validate(['modo' => 'nullable|in:normal,hardcore']);

        $nivel = Nivel::findOrFail($id);
        $hardcore = $request->query('modo') === 'hardcore';

        // (Jared) saco los retos al azar del modo elegido para que cada partida no salga igual
        $retos = Reto::where('nivel_id', $nivel->id)
            ->where('hardcore', $hardcore)
            ->inRandomOrder()
            ->limit(self::RETOS_POR_PARTIDA)
            ->get();

        // (Jared) si el nivel aun no tiene suficientes retos en este modo no deja empezar la partida porque no tendría lógica
        if ($retos->count() < self::RETOS_POR_PARTIDA) {
            return response()->json([
                'message' => 'Este nivel todavía no tiene suficientes retos en este modo.',
            ], 422);
        }

        return response()->json([
            'nivel' => $nivel,
            'modo' => $hardcore ? 'hardcore' : 'normal',
            'segundos' => $this->segundosPorReto($nivel, $hardcore),
            'retos' => $retos,
        ]);
    }

    public function guardar(Request $request)
    {
        $datos = $request->validate([
            'codigo' => 'required|string|exists:jugadores,codigo',
            'nivel_id' => 'required|integer|exists:niveles,id',
            'hardcore' => 'sometimes|boolean',
            'aciertos' => 'required|integer|min:0|max:' . self::RETOS_POR_PARTIDA,
            'tiempo_total' => 'required|integer|min:0',
            'puntaje' => 'required|integer|min:0',
        ]);

        $hardcore = $request->boolean('hardcore');
        $nivel = Nivel::find($datos['nivel_id']);

        // (Jared) calculo el puntaje maximo posible en este nivel para rechazar puntajes inventados y prevenir vulnerabilidades
        // (Jared) cada segundo que sobra da un punto, y en normal la emergencia puede sumar sus segundos una vez
        $segundos = $this->segundosPorReto($nivel, $hardcore);
        $maximo = self::PUNTOS_MAXIMOS_SIN_TIEMPO + self::RETOS_POR_PARTIDA * $segundos + ($hardcore ? 0 : self::SEGUNDOS_EMERGENCIA);

        if ($datos['puntaje'] > $maximo) {
            throw ValidationException::withMessages([
                'puntaje' => "El puntaje no puede ser mayor que $maximo en este nivel.",
            ]);
        }

        // (Jared) el jugador ya existe porque se crea en el inicio con POST /api/jugadores
        $jugador = Jugador::where('codigo', $datos['codigo'])->first();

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

    // (Jared) en hardcore hay menos segundos por reto
    private function segundosPorReto($nivel, $hardcore)
    {
        return $hardcore ? $nivel->segundos - self::SEGUNDOS_MENOS_HARDCORE : $nivel->segundos;
    }

    private function estrellas($aciertos, $puntaje, $hardcore)
    {
        // (Jared) en el modo hardcore no hay estrellas y con menos aciertos que esos es gameover por los corazones
        if ($hardcore || $aciertos < self::ACIERTOS_PARA_PASAR) {
            return 0;
        }

        if ($puntaje >= self::PUNTAJE_TRES_ESTRELLAS) {
            return 3;
        }

        if ($puntaje >= self::PUNTAJE_DOS_ESTRELLAS) {
            return 2;
        }

        return 1;
    }
}