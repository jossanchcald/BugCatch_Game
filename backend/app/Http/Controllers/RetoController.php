<?php

namespace App\Http\Controllers;

use App\Models\Reto;
use Illuminate\Http\Request;
use App\Models\Nivel;
use Illuminate\Validation\ValidationException;

class RetoController extends Controller
{
    // (Josue) esta funcion es para que tanto el get como el post de la gestion de retos sea protegido por la clave de acceso
    private function claveValida(Request $request): bool {
        $claveServidor = config('app.acceso_retos');
        $claveRecibida = $request->header('X-Clave-Acceso');

        // (Josue) si no se ha definido ACCESO_RETOS, la clave seria nula y quedaria abierto, asi que tambien se niega accesp
        return !empty($claveServidor) && is_string($claveRecibida) && hash_equals($claveServidor, $claveRecibida);
    }

    public function index(Request $request) {

        // (Josue) se revisa la clave de acceso, si esta mal se devuelve 403 prohibido
        if (!$this->claveValida($request)) {
            return response()->json(['message' => 'Clave de acceso incorrecta.'], 403);
        }

        $request->validate([
            'modo' => 'sometimes|in:normal,hardcore',
        ]);

        // (Josue) se arma el query get a la tabla de retos con los filtros opcionales
        $retos = Reto::query()
            ->when($request->query('nivel_id'), fn ($q, $nivel) => $q->where('nivel_id', $nivel))
            ->when($request->query('lenguaje'), fn ($q, $lenguaje) => $q->where('lenguaje', $lenguaje))
            ->when($request->query('tipo_error'), fn ($q, $tipo) => $q->where('tipo_error', $tipo))
            ->when($request->query('modo'), fn ($q, $modo) => $q->where('hardcore', $modo === 'hardcore'))
            ->orderBy('id') // (Josue) se ordena para q la respuesta tenga el mismo orden siempre
            ->get();

        return response()->json($retos);
    }

    public function store(Request $request) {
        // (Josue) se revisa la clave de acceso, si esta mal se devuelve 403 prohibido
        if (!$this->claveValida($request)) {
            return response()->json(['message' => 'Clave de acceso incorrecta.'], 403);
        }

        // (Josue) se validan los datos, si algo no cumple, Laravel responde 422 y no sigue
        $datos = $request->validate([
            'nivel_id' => 'required|integer|exists:niveles,id',
            'lenguaje' => 'required|string|max:50',
            'codigo' => 'required|string',
            'linea_error' => 'required|integer|min:1',
            'tipo_error' => 'required|in:lexico,sintactico,semantico',
            'explicacion' => 'required|string|max:300',
            'hardcore' => 'sometimes|boolean',
        ]);

        // (Josue) se validan las reglas q dependen de mas de un campo
        $totalLineas = count(preg_split('/\R/', $datos['codigo']));

        if ($totalLineas > 30) {
            throw ValidationException::withMessages([
                'codigo' => 'El código no puede tener más de 30 líneas.',
            ]);
        }

        if ($datos['linea_error'] > $totalLineas) {
            throw ValidationException::withMessages([
                'linea_error' => "La línea del error no puede ser mayor que $totalLineas (las líneas del código).",
            ]);
        }

        $nivel = Nivel::find($datos['nivel_id']);
        if (strcasecmp($nivel->lenguaje, $datos['lenguaje']) !== 0) {
            throw ValidationException::withMessages([
                'lenguaje' => "El lenguaje de este nivel es {$nivel->lenguaje}.",
            ]);
        }

        // (Josue) se inserta la fila si todo está correcto
        $datos['hardcore'] = $request->boolean('hardcore');
        $reto = Reto::create($datos);

        return response()->json($reto, 201);
    }
}