// (Jared) aqui pasan todas las llamadas al backend, si cambia la direccion solo se toca el .env y no hay que cambiar esto a cada rato
const URL_API = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'

type Encabezados = Record<string, string>

export class ErrorApi extends Error {
  estado: number
  errores: Record<string, string[]>

  constructor(estado: number, mensaje: string, errores: Record<string, string[]> = {}) {
    super(mensaje)
    this.estado = estado
    this.errores = errores
  }
}

async function pedir<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  let respuesta: Response

  try {
    respuesta = await fetch(URL_API + ruta, {
      ...opciones,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...opciones.headers },
    })
  } catch {
    throw new ErrorApi(0, 'No se pudo conectar con el servidor')
  }

  const datos = await respuesta.json().catch(() => null)

  // (Jared) esto sale cuando se pasan de 10 envios por minuto, Laravel lo manda en ingles asi que lo pongo yo
  if (respuesta.status === 429) {
    throw new ErrorApi(429, 'Hiciste demasiados intentos seguidos, espera un minuto')
  }

  // (Jared) Laravel ya manda el mensaje del error y, si es un 422, lo que falla en cada campo para tener un mejor contexto
  if (!respuesta.ok) {
    throw new ErrorApi(respuesta.status, datos?.message ?? 'Algo salió mal, intenta de nuevo', datos?.errors ?? {})
  }

  return datos as T
}

// (GET)
export function consultarApi<T>(ruta: string, encabezados: Encabezados = {}) {
  return pedir<T>(ruta, { headers: encabezados })
}

// (POST) Aqui mismo se pasan a JSON
// (Jared) keepalive hace que el envio termine aunque el jugador cierre la pagina justo despues
// mas que todo para evitar que no se guarden bien los resultados de los jugadores
export function enviarApi<T>(ruta: string, datos: unknown, encabezados: Encabezados = {}) {
  return pedir<T>(ruta, { method: 'POST', headers: encabezados, body: JSON.stringify(datos), keepalive: true })
}