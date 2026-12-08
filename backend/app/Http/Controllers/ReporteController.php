<?php

namespace App\Http\Controllers;

use App\Models\Reporte;
use Illuminate\Http\Request;

class ReporteController extends Controller
{
    public function guardar(Request $request)
    {
        // (Leiner) si algo no cumple, Laravel responde 422 solo y no sigue
        $datos = $request->validate([
            'reto_id' => 'required|integer|exists:retos,id',
            'mensaje' => 'required|string|max:300',
        ]);

        $reporte = Reporte::create($datos);

        return response()->json($reporte, 201);
    }
}
