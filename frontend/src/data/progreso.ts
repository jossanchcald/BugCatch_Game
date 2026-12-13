import type { FilaRanking, NivelProgreso } from '../types'

// (Jared) progreso y ranking de prueba con la forma de GET /api/progreso y GET /api/ranking
export const progresoPrueba: NivelProgreso[] = [
  { id: 1, materia: 'Fundamentos de Programación', lenguaje: 'Python', estrellas: 3, puntaje: 900, desbloqueado: true },
  { id: 2, materia: 'Programación Orientada a Objetos', lenguaje: 'Java', estrellas: 2, puntaje: 740, desbloqueado: true },
  { id: 3, materia: 'Sistemas de Bases de Datos', lenguaje: 'SQL', estrellas: 0, puntaje: 0, desbloqueado: true },
  { id: 4, materia: 'Programación de Sistemas', lenguaje: 'C', estrellas: 0, puntaje: 0, desbloqueado: false },
  { id: 5, materia: 'Lenguajes de Programación', lenguaje: 'PHP', estrellas: 0, puntaje: 0, desbloqueado: false },
]

export const rankingPrueba: FilaRanking[] = [
  { posicion: 1, apodo: 'luisa_dev', codigo: 'luisa_dev#2201', puntaje: 3420 },
  { posicion: 2, apodo: 'byte_rider', codigo: 'byte_rider#0815', puntaje: 3180 },
  { posicion: 3, apodo: 'maria', codigo: 'maria#1290', puntaje: 3180 },
  { posicion: 4, apodo: 'jared_dev', codigo: 'jared_dev#5517', puntaje: 1640 },
  { posicion: 5, apodo: 'el_compilador', codigo: 'el_compilador#4402', puntaje: 980 },
]
