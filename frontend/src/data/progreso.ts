import type { FilaRanking, Modo, NivelProgreso } from '../types'

// (Jared) progreso y ranking de prueba con la forma de GET /api/progreso y GET /api/ranking
// (Leiner) el nivel 1 esta superado en hardcore (rojo), el 2 tiene el hardcore abierto y el 4 y 5 estan bloqueados
export const progresoPrueba: NivelProgreso[] = [
  {
    id: 1, materia: 'Fundamentos de Programación', lenguaje: 'Python', estrellas: 3, puntaje: 900, desbloqueado: true,
    hardcore: { desbloqueado: true, superado: true, puntaje: 850 }, jugable: true,
  },
  {
    id: 2, materia: 'Programación Orientada a Objetos', lenguaje: 'Java', estrellas: 2, puntaje: 740, desbloqueado: true,
    hardcore: { desbloqueado: true, superado: false, puntaje: 250 }, jugable: true,
  },
  {
    id: 3, materia: 'Sistemas de Bases de Datos', lenguaje: 'SQL', estrellas: 0, puntaje: 0, desbloqueado: true,
    hardcore: { desbloqueado: false, superado: false, puntaje: 0 }, jugable: true,
  },
  {
    id: 4, materia: 'Programación de Sistemas', lenguaje: 'C', estrellas: 0, puntaje: 0, desbloqueado: false,
    hardcore: { desbloqueado: false, superado: false, puntaje: 0 }, jugable: true,
  },
  {
    id: 5, materia: 'Lenguajes de Programación', lenguaje: 'PHP', estrellas: 0, puntaje: 0, desbloqueado: false,
    hardcore: { desbloqueado: false, superado: false, puntaje: 0 }, jugable: true,
  },
]

// (Leiner) mejor partida de cada jugador por nivel: [nivel, puntaje, tiempo, fecha]
type Mejor = [number, number, number, string]

interface JugadorPrueba {
  apodo: string
  codigo: string
  normal: Mejor[]
  hardcore: Mejor[]
}

const jugadoresPrueba: JugadorPrueba[] = [
  {
    apodo: 'luisa_dev', codigo: 'luisa_dev#2201',
    normal: [[1, 1050, 70, '2026-12-07'], [2, 980, 90, '2026-12-07'], [3, 820, 110, '2026-12-08'], [4, 570, 120, '2026-12-08']],
    hardcore: [[1, 900, 100, '2026-12-09'], [2, 760, 120, '2026-12-10']],
  },
  {
    apodo: 'byte_rider', codigo: 'byte_rider#0815',
    normal: [[1, 1000, 80, '2026-12-08'], [2, 1000, 100, '2026-12-08'], [3, 780, 130, '2026-12-09']],
    hardcore: [[1, 880, 110, '2026-12-11']],
  },
  // (Leiner) maria empata con byte_rider (2780) pero tardo menos: va arriba
  {
    apodo: 'maria', codigo: 'maria#1290',
    normal: [[1, 1100, 60, '2026-12-10'], [2, 900, 90, '2026-12-10'], [3, 780, 120, '2026-12-11']],
    hardcore: [],
  },
  {
    apodo: 'jared_dev', codigo: 'jared_dev#5517',
    normal: [[1, 900, 150, '2026-12-09'], [2, 740, 140, '2026-12-09']],
    hardcore: [[1, 950, 90, '2026-12-12'], [2, 820, 100, '2026-12-12'], [3, 700, 110, '2026-12-13']],
  },
  {
    apodo: 'el_compilador', codigo: 'el_compilador#4402',
    normal: [[1, 980, 100, '2026-12-06']],
    hardcore: [[1, 870, 95, '2026-12-07']],
  },
  { apodo: 'ana', codigo: 'ana#3318', normal: [[1, 900, 150, '2026-12-10'], [2, 700, 120, '2026-12-10']], hardcore: [] },
  { apodo: 'beto', codigo: 'beto#9554', normal: [[1, 900, 140, '2026-12-09'], [2, 700, 130, '2026-12-09']], hardcore: [] },
  { apodo: 'carla', codigo: 'carla#1207', normal: [[1, 950, 100, '2026-12-12'], [2, 650, 120, '2026-12-12']], hardcore: [] },
  { apodo: 'eva', codigo: 'eva#0101', normal: [[1, 600, 160, '2026-12-11']], hardcore: [] },
  { apodo: 'fer', codigo: 'fer#0202', normal: [[1, 580, 170, '2026-12-11']], hardcore: [] },
  { apodo: 'gabo', codigo: 'gabo#0303', normal: [[1, 450, 190, '2026-12-11']], hardcore: [] },
  { apodo: 'hugo', codigo: 'hugo#0404', normal: [[1, 420, 200, '2026-12-11']], hardcore: [] },
]

// (Leiner) arma el top 10 con las mismas reglas que GET /api/ranking:
// (Leiner) suma los mejores de cada nivel y desempata por menos tiempo y luego por quien lo logro antes
export function rankingDePrueba(modo: Modo = 'normal', nivel: number | null = null): FilaRanking[] {
  return jugadoresPrueba
    .map((jugador) => ({
      jugador,
      mejores: jugador[modo].filter(([n]) => nivel === null || n === nivel),
    }))
    .filter(({ mejores }) => mejores.length > 0) // (Leiner) solo los que jugaron ese modo o nivel
    .map(({ jugador, mejores }) => ({
      apodo: jugador.apodo,
      codigo: jugador.codigo,
      puntaje: mejores.reduce((suma, [, puntaje]) => suma + puntaje, 0),
      tiempo: mejores.reduce((suma, [, , tiempo]) => suma + tiempo, 0),
      logrado: mejores.map(([, , , fecha]) => fecha).sort().at(-1) ?? '',
    }))
    .sort((a, b) => b.puntaje - a.puntaje || a.tiempo - b.tiempo || a.logrado.localeCompare(b.logrado))
    .slice(0, 10)
    .map((fila, i) => ({ posicion: i + 1, ...fila }))
}

// (Leiner) ranking general normal, como responde GET /api/ranking sin filtros
export const rankingPrueba: FilaRanking[] = rankingDePrueba()
