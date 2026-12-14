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
        // (Leiner) ?nivel=ID y ?modo=hardcore son opcionales: sin nada sale el ranking general normal
        $datos = $request->validate([
            'nivel' => 'nullable|integer|exists:niveles,id',
            'modo' => 'nullable|in:normal,hardcore',
        ]);
        $nivel = $datos['nivel'] ?? null;
        $hardcore = ($datos['modo'] ?? 'normal') === 'hardcore';

        // (Leiner) paso 1: numero las partidas de cada jugador en cada nivel de mejor a peor
        // (Leiner) mejor = mas puntaje, si empata menos tiempo y si sigue empatado la primera que hizo
        $partidas = DB::table('partidas')
            ->select('jugador_id', 'puntaje', 'tiempo_total', 'created_at')
            ->selectRaw('ROW_NUMBER() OVER (PARTITION BY jugador_id, nivel_id ORDER BY puntaje DESC, tiempo_total ASC, created_at ASC, id ASC) as orden')
            ->where('hardcore', $hardcore) // (Leiner) cada modo tiene su propio ranking
            ->when($nivel, fn ($q) => $q->where('nivel_id', $nivel));

        // (Leiner) paso 2: me quedo con la mejor de cada nivel y las sumo
        // (Leiner) desempate: mas puntaje, luego menos tiempo y luego quien completo ese total antes
        $ranking = DB::table('jugadores as j')
            ->joinSub($partidas, 'm', 'm.jugador_id', '=', 'j.id')
            ->where('m.orden', 1)
            ->select('j.apodo', 'j.codigo')
            ->selectRaw('SUM(m.puntaje) as puntaje, SUM(m.tiempo_total) as tiempo, MAX(m.created_at) as logrado')
            ->groupBy('j.id', 'j.apodo', 'j.codigo')
            ->orderByDesc('puntaje')
            ->orderBy('tiempo')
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
                'tiempo' => (int) $fila->tiempo,
                'logrado' => $fila->logrado,
            ]);

        return response()->json([
            'modo' => $hardcore ? 'hardcore' : 'normal',
            'nivel' => $nivel ? Nivel::find($nivel) : null,
            'ranking' => $ranking,
        ]);
    }
}
