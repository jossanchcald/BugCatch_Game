<?php

namespace App\Http\Controllers;

use App\Models\Jugador;
use App\Models\Nivel;
use App\Models\Partida;
use App\Models\Reto;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProgresoController extends Controller
{
    public function progreso($codigo)
    {
        // (Leiner) si el codigo no existe responde 404
        $jugador = Jugador::where('codigo', $codigo)->firstOrFail();

        // (Leiner) un jugador puede repetir un nivel, asi que me quedo con lo mejor de cada nivel y modo
        // (Leiner) en hardcore hay un solo corazon, asi que superarlo es acertar los 5 retos
        $mejores = Partida::where('jugador_id', $jugador->id)
            ->selectRaw('nivel_id, hardcore, MAX(estrellas) as estrellas, MAX(puntaje) as puntaje, MAX(aciertos = 5) as superado')
            ->groupBy('nivel_id', 'hardcore')
            ->get();
        $normales = $mejores->where('hardcore', false)->keyBy('nivel_id');
        $hardcores = $mejores->where('hardcore', true)->keyBy('nivel_id');

        // (Leiner) cuantos retos tiene cada nivel en cada modo, para saber si se puede jugar
        $retos = Reto::selectRaw('nivel_id, SUM(hardcore = 0) as normales, SUM(hardcore = 1) as hardcores')
            ->groupBy('nivel_id')
            ->get()
            ->keyBy('nivel_id');

        $niveles = [];
        $desbloqueado = true; // (Leiner) el nivel 1 siempre esta abierto
        $anteriorHardcore = true; // (Leiner) el nivel 1 no necesita un hardcore anterior

        foreach (Nivel::orderBy('id')->get() as $nivel) {
            $normal = $normales->get($nivel->id);
            $hardcore = $hardcores->get($nivel->id);
            $cuantos = $retos->get($nivel->id);

            $estrellas = $normal ? (int) $normal->estrellas : 0;
            $superado = $hardcore ? (bool) $hardcore->superado : false;

            $niveles[] = [
                'id' => $nivel->id,
                'materia' => $nivel->materia,
                'lenguaje' => $nivel->lenguaje,
                'estrellas' => $estrellas,
                'puntaje' => $normal ? (int) $normal->puntaje : 0,
                'desbloqueado' => $desbloqueado,
                // (Leiner) hardcore: pasar este nivel en normal y, desde el 2, superar el anterior en hardcore
                'hardcore' => [
                    'desbloqueado' => $estrellas >= 1 && $anteriorHardcore,
                    'superado' => $superado,
                    'puntaje' => $hardcore ? (int) $hardcore->puntaje : 0,
                ],
                // (Leiner) se puede jugar si tiene al menos 5 retos en cada modo
                'jugable' => $cuantos && $cuantos->normales >= 5 && $cuantos->hardcores >= 5,
            ];

            // (Leiner) el siguiente nivel se abre solo si en este gano al menos 1 estrella
            $desbloqueado = $desbloqueado && $estrellas >= 1;
            $anteriorHardcore = $superado;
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
