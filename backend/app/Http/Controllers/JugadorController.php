<?php

namespace App\Http\Controllers;

use App\Models\Jugador;
use Illuminate\Http\Request;

class JugadorController extends Controller
{
    // (Jared) el codigo se crea apenas el jugador pone su usuario en el inicio, asi lo tiene desde antes de jugar
    public function crear(Request $request)
    {
        $datos = $request->validate([
            'apodo' => ['required', 'string', 'max:30', 'regex:' . Jugador::FORMATO_APODO],
        ], [
            'apodo.required' => 'Escribe tu usuario para empezar.',
            'apodo.max' => 'El usuario puede tener máximo 30 caracteres.',
            'apodo.regex' => 'El usuario solo puede tener letras, números, guion bajo, punto o guion.',
        ]);

        $jugador = Jugador::crearConApodo($datos['apodo']);

        return response()->json($jugador, 201);
    }
}