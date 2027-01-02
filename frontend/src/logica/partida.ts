import type { Reto, TipoError } from '../types'

export type Ayuda = 'linea' | 'corazones' | 'emergencia'

interface Respuesta {
  correcta: boolean
  porTiempo: boolean
  puntos: number
  linea: number | null
}

export interface Jugada {
  reto: Reto
  correcta: boolean
  porTiempo: boolean
  linea: number | null
}

interface EstadoPartida {
  retos: Reto[]
  hardcore: boolean
  segundos: number
  indice: number
  vidas: number
  racha: number
  aciertos: number
  puntaje: number
  tiempo: number
  tiempoMaximo: number
  tiempoTotal: number
  linea: number | null
  fase: 'jugando' | 'respondido' | 'terminado'
  respuesta: Respuesta | null
  historial: Jugada[]
  emergenciaUsada: boolean
  pista: TipoError | null
  globito: Ayuda | null
  vistas: Ayuda[]
}

type Accion =
  | { tipo: 'tick' }
  | { tipo: 'elegirLinea'; linea: number }
  | { tipo: 'responder'; error: TipoError }
  | { tipo: 'emergencia' }
  | { tipo: 'siguiente' }
  | { tipo: 'cerrarGlobito' }
  | { tipo: 'terminar' }

// (Jared) las reglas del juego en un solo lugar, el backend usa los mismos valores
const VIDAS_NORMAL = 3
const VIDAS_HARDCORE = 1
const PUNTOS_POR_ACIERTO = 100
export const SEGUNDOS_EMERGENCIA = 10
export const RACHA_EMERGENCIA = 3
export const PUNTAJE_DOS_ESTRELLAS = 500
export const PUNTAJE_TRES_ESTRELLAS = 750

export const nombreTipo: Record<TipoError, string> = {
  lexico: 'léxico',
  sintactico: 'sintáctico',
  semantico: 'semántico',
}

export function vidasIniciales(hardcore: boolean) {
  return hardcore ? VIDAS_HARDCORE : VIDAS_NORMAL
}

// (Jared) en hardcore no hay estrellas, en normal 1 por pasar y las otras dos segun el puntaje
export function estrellas(vidas: number, puntaje: number, hardcore: boolean) {
  if (vidas === 0 || hardcore) return 0
  if (puntaje >= PUNTAJE_TRES_ESTRELLAS) return 3
  if (puntaje >= PUNTAJE_DOS_ESTRELLAS) return 2
  return 1
}

// (Jared) x1 al inicio, x1.5 con 2 aciertos seguidos y x2 desde el tercero
export function multiplicador(racha: number) {
  if (racha >= 3) return 2
  if (racha === 2) return 1.5
  return 1
}

export function formatoTiempo(segundos: number) {
  const s = Math.max(segundos, 0)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function crearEstado(retos: Reto[], segundos: number, hardcore: boolean, vistas: Ayuda[]): EstadoPartida {
  // (Jared) el backend ya manda los 5 retos en desorden y los segundos con los de menos si es hardcore
  return {
    retos,
    hardcore,
    segundos,
    indice: 0,
    vidas: vidasIniciales(hardcore),
    racha: 0,
    aciertos: 0,
    puntaje: 0,
    tiempo: segundos,
    tiempoMaximo: segundos,
    tiempoTotal: 0,
    linea: null,
    fase: 'jugando',
    respuesta: null,
    historial: [],
    emergenciaUsada: false,
    pista: null,
    globito: vistas.includes('linea') ? null : 'linea',
    vistas,
  }
}

function fallar(estado: EstadoPartida, porTiempo: boolean): EstadoPartida {
  const mostrarCorazones = !estado.hardcore && !estado.vistas.includes('corazones')

  return {
    ...estado,
    vidas: estado.vidas - 1,
    racha: 0,
    tiempo: porTiempo ? 0 : estado.tiempo,
    tiempoTotal: estado.tiempoTotal + estado.tiempoMaximo - (porTiempo ? 0 : estado.tiempo),
    fase: 'respondido',
    respuesta: { correcta: false, porTiempo, puntos: 0, linea: estado.linea },
    historial: [...estado.historial, { reto: estado.retos[estado.indice], correcta: false, porTiempo, linea: estado.linea }],
    globito: mostrarCorazones ? 'corazones' : null,
  }
}

export function partidaReducer(estado: EstadoPartida, accion: Accion): EstadoPartida {
  const reto = estado.retos[estado.indice]

  switch (accion.tipo) {
    case 'tick': {
      // (Jared) el tiempo no corre si ya respondio o si hay un globito abierto
      if (estado.fase !== 'jugando' || estado.globito) return estado
      if (estado.tiempo <= 1) return fallar(estado, true)
      return { ...estado, tiempo: estado.tiempo - 1 }
    }

    case 'elegirLinea': {
      if (estado.fase !== 'jugando') return estado
      return { ...estado, linea: accion.linea }
    }

    case 'responder': {
      if (estado.fase !== 'jugando' || estado.linea === null) return estado
      // (Jared) si uso emergencia solo puede responder con el tipo que se revelo
      if (estado.pista && accion.error !== estado.pista) return estado
      const correcta = estado.linea === reto.linea_error && accion.error === reto.tipo_error
      if (!correcta) return fallar(estado, false)

      const racha = estado.racha + 1
      // (Jared) los puntos del acierto por el multiplicador mas 1 punto por cada segundo que sobro
      const puntos = PUNTOS_POR_ACIERTO * multiplicador(racha) + estado.tiempo

      return {
        ...estado,
        racha,
        aciertos: estado.aciertos + 1,
        puntaje: estado.puntaje + puntos,
        tiempoTotal: estado.tiempoTotal + estado.tiempoMaximo - estado.tiempo,
        fase: 'respondido',
        respuesta: { correcta: true, porTiempo: false, puntos, linea: estado.linea },
        historial: [...estado.historial, { reto, correcta: true, porTiempo: false, linea: estado.linea }],
      }
    }

    case 'emergencia': {
      const sePuede = !estado.hardcore && !estado.emergenciaUsada && estado.racha >= RACHA_EMERGENCIA && estado.fase === 'jugando'
      if (!sePuede) return estado
      return {
        ...estado,
        pista: reto.tipo_error,
        tiempo: estado.tiempo + SEGUNDOS_EMERGENCIA,
        tiempoMaximo: estado.tiempoMaximo + SEGUNDOS_EMERGENCIA,
        racha: 0,
        emergenciaUsada: true,
      }
    }

    case 'siguiente': {
      if (estado.fase !== 'respondido') return estado
      // (Jared) el globito de emergencia sale la primera vez que se puede usar
      const mostrarEmergencia = !estado.hardcore && !estado.emergenciaUsada && estado.racha >= RACHA_EMERGENCIA && !estado.vistas.includes('emergencia')

      return {
        ...estado,
        indice: estado.indice + 1,
        tiempo: estado.segundos,
        tiempoMaximo: estado.segundos,
        linea: null,
        fase: 'jugando',
        respuesta: null,
        pista: null,
        globito: mostrarEmergencia ? 'emergencia' : null,
      }
    }

    case 'cerrarGlobito': {
      if (!estado.globito) return estado
      return { ...estado, vistas: [...estado.vistas, estado.globito], globito: null }
    }

    case 'terminar': {
      if (estado.fase !== 'respondido') return estado
      return { ...estado, fase: 'terminado' }
    }
  }
}