<?php

namespace App\Http\Controllers;

use App\Models\Jugador;
use App\Models\Nivel;
use App\Models\Partida;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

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

    public function ranking(Request $request)
    {
        // (Leiner) ?nivel=ID es opcional: sin el sale el ranking general
        $datos = $request->validate([
            'nivel' => 'nullable|integer|exists:niveles,id',
        ]);
        $nivel = $datos['nivel'] ?? null;

        // (Leiner) paso 1: el mejor puntaje de cada jugador en cada nivel
        $mejores = DB::table('partidas')
            ->select('jugador_id', 'nivel_id')
            ->selectRaw('MAX(puntaje) as puntaje')
            ->when($nivel, fn ($q) => $q->where('nivel_id', $nivel))
            ->groupBy('jugador_id', 'nivel_id');

        // (Leiner) paso 2: cuando logro ese mejor puntaje (la primera vez, si lo repitio)
        $logros = DB::table('partidas as p')
            ->joinSub($mejores, 'm', function ($join) {
                $join->on('p.jugador_id', '=', 'm.jugador_id')
                    ->on('p.nivel_id', '=', 'm.nivel_id')
                    ->on('p.puntaje', '=', 'm.puntaje');
            })
            ->select('m.jugador_id', 'm.nivel_id', 'm.puntaje')
            ->selectRaw('MIN(p.created_at) as logrado')
            ->groupBy('m.jugador_id', 'm.nivel_id', 'm.puntaje');

        // (Leiner) paso 3: sumo los mejores de cada nivel; en empate gana quien completo ese total antes
        $ranking = DB::table('jugadores as j')
            ->joinSub($logros, 'l', 'l.jugador_id', '=', 'j.id')
            ->select('j.apodo', 'j.codigo')
            ->selectRaw('SUM(l.puntaje) as puntaje, MAX(l.logrado) as logrado')
            ->groupBy('j.id', 'j.apodo', 'j.codigo')
            ->orderByDesc('puntaje')
            ->orderBy('logrado')
            ->orderBy('j.id')
            ->limit(10)
            ->get()
            ->values()
            ->map(fn ($fila, $i) => [
                'posicion' => $i + 1,
                'apodo' => $fila->apodo,
                'codigo' => $fila->codigo,
                'puntaje' => (int) $fila->puntaje,
                'logrado' => $fila->logrado,
            ]);

        return response()->json([
            'nivel' => $nivel ? Nivel::find($nivel) : null,
            'ranking' => $ranking,
        ]);
    }
}
