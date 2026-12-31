<?php

use App\Http\Controllers\JugadorController;
use App\Http\Controllers\PartidaController;
use App\Http\Controllers\ProgresoController;
use App\Http\Controllers\ReporteController;
use App\Http\Controllers\RetoController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

#Aqui van las Route::METHOD :D
Route::post('/jugadores', [JugadorController::class, 'crear'])->middleware('throttle:10,1');
Route::get('/niveles/{id}/retos', [PartidaController::class, 'retosDelNivel']);
Route::post('/partidas', [PartidaController::class, 'guardar'])->middleware('throttle:10,1');
Route::post('/reportes', [ReporteController::class, 'guardar'])->middleware('throttle:10,1');
Route::get('/progreso/{codigo}', [ProgresoController::class, 'progreso']);
Route::get('/ranking', [ProgresoController::class, 'ranking']);
Route::get('/retos', [RetoController::class, 'index']);
Route::post('/retos', [RetoController::class, 'store'])->middleware('throttle:10,1');