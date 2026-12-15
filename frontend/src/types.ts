// (Jared) tipos con la misma forma que devuelve el backend, asi al conectar no hay que cambiar nada xd

export type TipoError = 'lexico' | 'sintactico' | 'semantico'

export interface Nivel {
  id: number
  materia: string
  lenguaje: string
  segundos: number
}

export interface Reto {
  id: number
  nivel_id: number
  hardcore: boolean
  lenguaje: string
  codigo: string
  linea_error: number
  tipo_error: TipoError
  explicacion: string
}

export interface Jugador {
  id: number
  apodo: string
  codigo: string
}

export interface Partida {
  id: number
  jugador_id: number
  nivel_id: number
  hardcore: boolean
  aciertos: number
  tiempo_total: number
  puntaje: number
  estrellas: number
}

// (Leiner) cada modo tiene su propio ranking
export type Modo = 'normal' | 'hardcore'

// (Leiner) como va el jugador en el hardcore de un nivel
export interface HardcoreProgreso {
  desbloqueado: boolean
  superado: boolean
  puntaje: number
}

export interface NivelProgreso {
  id: number
  materia: string
  lenguaje: string
  estrellas: number
  puntaje: number
  desbloqueado: boolean
  hardcore: HardcoreProgreso
  jugable: boolean // (Leiner) si el nivel tiene al menos 5 retos en cada modo
}

export interface FilaRanking {
  posicion: number
  apodo: string
  codigo: string
  puntaje: number
  tiempo: number // (Leiner) segundos usados, sirve para desempatar
  logrado: string
}
