// (Jared) aqui pasan todas las llamadas al backend, si cambia la direccion solo se toca el .env
// Asi no tenemos que estar cambiando esto a cada rato
const URL_API = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'

export class ErrorApi extends Error {
  estado: number
  errores: Record<string, string[]>

  constructor(estado: number, mensaje: string, errores: Record<string, string[]> = {}) {
    super(mensaje)
    this.estado = estado
    this.errores = errores
  }
}

export async function pedir<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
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