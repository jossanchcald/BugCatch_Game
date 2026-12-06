<?php

namespace Database\Seeders;

use App\Models\Reto;
use Illuminate\Database\Seeder;

class RetosIniciales extends Seeder
{
    public function run(): void
    {
        $retos = [
            [
                'nivel_id' => 1,
                'lenguaje' => 'Python',
                'codigo' => implode("\n", [
                    'nombre = "Ana"',
                    'edad = 20',
                    'print("Hola, + nombre)',
                ]),
                'linea_error' => 3,
                'tipo_error' => 'lexico',
                'explicacion' => 'El texto "Hola, nunca se cierra con comillas, así que Python no puede reconocerlo.',
            ],
            [
                'nivel_id' => 1,
                'lenguaje' => 'Python',
                'codigo' => implode("\n", [
                    'numeros = [1, 2, 3]',
                    'for n in numeros',
                    '    print(n)',
                ]),
                'linea_error' => 2,
                'tipo_error' => 'sintactico',
                'explicacion' => 'Falta los dos puntos al final del for.',
            ],
            [
                'nivel_id' => 1,
                'lenguaje' => 'Python',
                'codigo' => implode("\n", [
                    'total = 0',
                    'for i in range(5):',
                    '    total = total + i',
                    'print(totl)',
                ]),
                'linea_error' => 4,
                'tipo_error' => 'semantico',
                'explicacion' => 'La variable totl no existe, la que se creó se llama total.',
            ],
            [
                'nivel_id' => 1,
                'lenguaje' => 'Python',
                'codigo' => implode("\n", [
                    'edad = input("Edad: ")',
                    'print(edad + 1)',
                ]),
                'linea_error' => 2,
                'tipo_error' => 'semantico',
                'explicacion' => 'input devuelve texto y no se puede sumar un texto con un número.',
            ],
            [
                'nivel_id' => 1,
                'lenguaje' => 'Python',
                'codigo' => implode("\n", [
                    'def saludar(nombre):',
                    '    return "Hola " + nombre',
                    'print(saludar("Luis")',
                ]),
                'linea_error' => 3,
                'tipo_error' => 'sintactico',
                'explicacion' => 'Falta cerrar el paréntesis del print.',
            ],
            [
                'nivel_id' => 2,
                'lenguaje' => 'Java',
                'codigo' => implode("\n", [
                    'public class Main {',
                    '    public static void main(String[] args) {',
                    '        int x = 5',
                    '        System.out.println(x);',
                    '    }',
                    '}',
                ]),
                'linea_error' => 3,
                'tipo_error' => 'sintactico',
                'explicacion' => 'En Java cada instrucción termina en punto y coma.',
            ],
            [
                'nivel_id' => 2,
                'lenguaje' => 'Java',
                'codigo' => implode("\n", [
                    'public class Main {',
                    '    public static void main(String[] args) {',
                    '        int edad = "veinte";',
                    '        System.out.println(edad);',
                    '    }',
                    '}',
                ]),
                'linea_error' => 3,
                'tipo_error' => 'semantico',
                'explicacion' => 'Una variable int no puede guardar un texto.',
            ],
            [
                'nivel_id' => 2,
                'lenguaje' => 'Java',
                'codigo' => implode("\n", [
                    'public class Main {',
                    '    public static void main(String[] args) {',
                    '        String saludo = "hola;',
                    '        System.out.println(saludo);',
                    '    }',
                    '}',
                ]),
                'linea_error' => 3,
                'tipo_error' => 'lexico',
                'explicacion' => 'El texto no se cierra con comillas, Java no puede reconocerlo.',
            ],
            [
                'nivel_id' => 2,
                'lenguaje' => 'Java',
                'codigo' => implode("\n", [
                    'public class Main {',
                    '    public static void main(String[] args) {',
                    '        int suma = 10;',
                    '        System.out.println(total);',
                    '    }',
                    '}',
                ]),
                'linea_error' => 4,
                'tipo_error' => 'semantico',
                'explicacion' => 'La variable total nunca se declaró.',
            ],
            [
                'nivel_id' => 2,
                'lenguaje' => 'Java',
                'codigo' => implode("\n", [
                    'public class Main {',
                    '    public static void main(String[] args) {',
                    '        int x = 7;',
                    '        if (x > 3 {',
                    '            System.out.println("mayor");',
                    '        }',
                    '    }',
                    '}',
                ]),
                'linea_error' => 4,
                'tipo_error' => 'sintactico',
                'explicacion' => 'Falta cerrar el paréntesis de la condición del if.',
            ],
        ];

        foreach ($retos as $reto) {
            Reto::create($reto);
        }
    }
}