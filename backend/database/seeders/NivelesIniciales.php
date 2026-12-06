<?php

namespace Database\Seeders;

use App\Models\Nivel;
use Illuminate\Database\Seeder;

class NivelesIniciales extends Seeder
{
    public function run(): void
    {
        $niveles = [
            ['materia' => 'Fundamentos de Programación', 'lenguaje' => 'Python', 'segundos' => 60],
            ['materia' => 'Programación Orientada a Objetos', 'lenguaje' => 'Java', 'segundos' => 55],
            ['materia' => 'Sistemas de Bases de Datos', 'lenguaje' => 'SQL', 'segundos' => 50],
            ['materia' => 'Programación de Sistemas', 'lenguaje' => 'C', 'segundos' => 45],
            ['materia' => 'Lenguajes de Programación', 'lenguaje' => 'PHP', 'segundos' => 40],
        ];

        foreach ($niveles as $nivel) {
            Nivel::create($nivel);
        }
    }
}