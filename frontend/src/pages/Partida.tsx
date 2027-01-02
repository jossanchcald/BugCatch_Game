import { useEffect, useEffectEvent, useReducer, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ErrorApi, consultarApi, enviarApi } from '../api'
import Boton from '../components/Boton'
import Corazones from '../components/Corazones'
import Globito from '../components/Globito'
import Resultado from '../components/Resultado'
import type { EstadoGuardado } from '../components/Resultado'
import CargandoSiTarda from '../components/CargandoSiTarda'
import Tarjeta from '../components/Tarjeta'
import { niveles } from '../data/niveles'
import {
  RACHA_EMERGENCIA,
  SEGUNDOS_EMERGENCIA,
  crearEstado,
  estrellas,
  formatoTiempo,
  multiplicador,
  nombreTipo,
  partidaReducer,
  vidasIniciales,
} from '../logica/partida'
import type { Ayuda } from '../logica/partida'
import type { Nivel, NivelProgreso, Reto, TipoError } from '../types'
import '../styles/partida.css'

interface RetosDelNivel {
  segundos: number
  retos: Reto[]
}

interface RespuestaProgreso {
  niveles: NivelProgreso[]
}

// (Jared) con estos segundos o menos el tiempo se pone en rojo
const SEGUNDOS_URGENTE = 10

const textosAyuda: Record<Ayuda, string> = {
  linea: 'Toca la línea con el error y elige su tipo',
  corazones: `Si pierdes los ${vidasIniciales(false)} corazones, pierdes el nivel`,
  emergencia: `¡Se activó el botón de Emergencia! Te dice el tipo de error y te da ${SEGUNDOS_EMERGENCIA} segundos, pero se te quita la racha`,
}

const extension: Record<string, string> = {
  Python: 'py',
  Java: 'java',
  SQL: 'sql',
  C: 'c',
  PHP: 'php',
}

const botonesTipo: { tipo: TipoError; texto: string }[] = [
  { tipo: 'lexico', texto: 'Léxico' },
  { tipo: 'sintactico', texto: 'Sintáctico' },
  { tipo: 'semantico', texto: 'Semántico' },
]

function leerAyudasVistas(): Ayuda[] {
  try {
    return JSON.parse(localStorage.getItem('ayudas') ?? '[]')
  } catch {
    return []
  }
}

export default function Partida() {
  const navigate = useNavigate()
  const { nivelId } = useParams()
  const [params] = useSearchParams()
  const hardcore = params.get('modo') === 'hardcore'
  const nivel = niveles.find((n) => n.id === Number(nivelId))
  const codigo = localStorage.getItem('codigo')
  const [datos, setDatos] = useState<RetosDelNivel | null>(null)
  const [error, setError] = useState<ErrorApi | null>(null)
  const [intento, setIntento] = useState(0)

  // (Jared) cada partida pide 5 retos nuevos al backend, tambien cuando le dan a reintentar
  useEffect(() => {
    if (!nivel || !codigo) return
    let cancelado = false
    consultarApi<RetosDelNivel>(`/niveles/${nivel.id}/retos?modo=${hardcore ? 'hardcore' : 'normal'}`)
      .then((respuesta) => {
        if (!cancelado) setDatos(respuesta)
      })
      .catch((e: ErrorApi) => {
        if (!cancelado) setError(e)
      })
    return () => {
      cancelado = true
    }
  }, [nivel, codigo, hardcore, intento])

  function reintentar() {
    setDatos(null)
    setError(null)
    setIntento(intento + 1)
  }

  if (!codigo) return <Navigate to="/" replace />
  if (!nivel) return <Navigate to="/mapa" replace />

  if (error) {
    return (
      <div className="pagina partida">
        <Tarjeta className="partida-carga">
          <p>{error.message}</p>
          <div className="partida-carga-botones">
            {/* (Jared) si es 422 el nivel no tiene retos suficientes, reintentar no cambia nada */}
            {error.estado !== 422 && <Boton onClick={reintentar}>Reintentar</Boton>}
            <Boton variante="secundario" onClick={() => navigate('/mapa')}>
              Volver al mapa
            </Boton>
          </div>
        </Tarjeta>
      </div>
    )
  }

  if (!datos) {
    return (
      <div className="pagina partida">
        <CargandoSiTarda>
          <Tarjeta className="partida-carga">
            <p>Cargando retos...</p>
          </Tarjeta>
        </CargandoSiTarda>
      </div>
    )
  }

  return (
    <Juego
      key={intento}
      codigo={codigo}
      nivel={nivel}
      hardcore={hardcore}
      retos={datos.retos}
      segundos={datos.segundos}
      onReintentar={reintentar}
    />
  )
}

interface PropsJuego {
  codigo: string
  nivel: Nivel
  hardcore: boolean
  retos: Reto[]
  segundos: number
  onReintentar: () => void
}

function Juego({ codigo, nivel, hardcore, retos, segundos, onReintentar }: PropsJuego) {
  const navigate = useNavigate()
  const [estado, dispatch] = useReducer(partidaReducer, null, () =>
    crearEstado(retos, segundos, hardcore, leerAyudasVistas()),
  )
  const [saliendo, setSaliendo] = useState(false)
  const [guardado, setGuardado] = useState<EstadoGuardado>('guardando')
  const [errorGuardado, setErrorGuardado] = useState('')
  const [siguientePasadoEnNormal, setSiguientePasadoEnNormal] = useState<boolean | null>(null)
  const siguiente = niveles.find((n) => n.id === nivel.id + 1)
  const esUltimo = estado.vidas === 0 || estado.indice === estado.retos.length - 1
  const termino = estado.fase !== 'jugando' && esUltimo
  const alTerminar = useEffectEvent(() => {
    guardarPartida()
  })

  // (Jared) se guarda apenas responde el ultimo reto o pierde, asi no se pierde aunque cierre la pagina sin ver el resultado
  useEffect(() => {
    if (termino) alTerminar()
  }, [termino])

  useEffect(() => {
    // (Jared) el tiempo tambien se pausa mientras pregunta si quiere salir
    if (estado.fase !== 'jugando' || estado.globito || saliendo) return
    const id = setInterval(() => dispatch({ tipo: 'tick' }), 1000)
    return () => clearInterval(id)
  }, [estado.fase, estado.globito, saliendo])

  const reto = estado.retos[estado.indice]
  const lineas = reto.codigo.split(/\r?\n/)
  const respuesta = estado.respuesta
  const puedeEmergencia = !estado.emergenciaUsada && estado.racha >= RACHA_EMERGENCIA && estado.fase === 'jugando'

  async function guardarPartida() {
    try {
      await enviarApi('/partidas', {
        codigo,
        nivel_id: nivel.id,
        hardcore,
        aciertos: estado.aciertos,
        tiempo_total: estado.tiempoTotal,
        puntaje: estado.puntaje,
      })
    } catch (err) {
      const e = err as ErrorApi
      setErrorGuardado(e.estado === 0 || e.estado === 429 ? e.message : 'Intenta de nuevo en un momento')
      setGuardado('error')
      return
    }

    setGuardado('guardado')

    // (Jared) solo hace falta el progreso para el aviso del hardcore del siguiente nivel
    if (hardcore && estado.vidas > 0 && siguiente) {
      try {
        const progreso = await consultarApi<RespuestaProgreso>(`/progreso/${encodeURIComponent(codigo)}`)
        setSiguientePasadoEnNormal((progreso.niveles.find((n) => n.id === siguiente.id)?.estrellas ?? 0) > 0)
      } catch {
        setSiguientePasadoEnNormal(null)
      }
    }
  }

  function volverAGuardar() {
    setGuardado('guardando')
    setErrorGuardado('')
    guardarPartida()
  }

  function cerrarGlobito() {
    if (estado.globito) {
      localStorage.setItem('ayudas', JSON.stringify([...estado.vistas, estado.globito]))
    }
    dispatch({ tipo: 'cerrarGlobito' })
  }

  function claseLinea(numero: number) {
    if (respuesta) {
      if (numero === reto.linea_error) return 'linea linea-correcta'
      if (numero === respuesta.linea) return 'linea linea-incorrecta'
      return 'linea'
    }
    return numero === estado.linea ? 'linea linea-elegida' : 'linea'
  }

  return (
    <div className="pagina partida">
      <header className="partida-cabecera">
        <div className="partida-titulo">
          <Boton
            variante="secundario"
            className={respuesta && esUltimo ? 'partida-salir partida-salir-oculto' : 'partida-salir'}
            onClick={() => setSaliendo(true)}
          >
            Salir
          </Boton>
          <h1>
            Nivel {nivel.id}: {nivel.materia}
            {hardcore && <span className="etiqueta-hardcore">Hardcore</span>}
          </h1>
        </div>

        <div className="partida-datos">
          <div className="dato">
            <Corazones vidas={estado.vidas} total={vidasIniciales(hardcore)} />
          </div>
          <div className={multiplicador(estado.racha) > 1 ? 'dato dato-racha' : 'dato'}>Racha ×{multiplicador(estado.racha)}</div>
          <div className="dato">Reto {estado.indice + 1} de {estado.retos.length}</div>
          <div className="dato">{estado.puntaje} pts</div>
          <div className={estado.tiempo <= SEGUNDOS_URGENTE ? 'dato dato-tiempo dato-urgente' : 'dato dato-tiempo'}>
            {formatoTiempo(estado.tiempo)}
          </div>
        </div>
      </header>

      <section className="codigo">
        <div className="codigo-pestana">reto.{extension[nivel.lenguaje] ?? 'txt'}</div>
        <div className="codigo-lineas">
          {lineas.map((texto, i) => (
            <button
              key={i}
              type="button"
              className={claseLinea(i + 1)}
              onClick={() => dispatch({ tipo: 'elegirLinea', linea: i + 1 })}
              disabled={estado.fase !== 'jugando'}
            >
              <span className="linea-numero">{i + 1}</span>
              <code>{texto || ' '}</code>
            </button>
          ))}
        </div>
      </section>

      {estado.fase === 'terminado' ? null : respuesta ? (
        <section className={respuesta.correcta ? 'aviso aviso-bien' : 'aviso aviso-mal'} aria-live="polite">
          <div>
            <h2>
              {respuesta.correcta && `¡Correcto! +${respuesta.puntos} puntos`}
              {!respuesta.correcta && estado.vidas === 0 && 'Te quedaste sin corazones'}
              {!respuesta.correcta && estado.vidas > 0 && (respuesta.porTiempo ? 'Se acabó el tiempo' : 'Fallaste')}
            </h2>
            {!respuesta.correcta && (
              <p className="aviso-solucion">
                {respuesta.linea === reto.linea_error
                  ? `Acertaste la línea, pero el error era ${nombreTipo[reto.tipo_error]}`
                  : `El error estaba en la línea ${reto.linea_error} y era ${nombreTipo[reto.tipo_error]}`}
              </p>
            )}
            <p>{reto.explicacion}</p>
          </div>
          {esUltimo ? (
            <Boton onClick={() => dispatch({ tipo: 'terminar' })}>Ver resultado</Boton>
          ) : (
            <Boton onClick={() => dispatch({ tipo: 'siguiente' })}>Siguiente</Boton>
          )}
        </section>
      ) : (
        <section className="respuesta">
          <p className="respuesta-pregunta">
            {estado.linea === null ? 'Toca la línea donde está el error' : `Línea ${estado.linea}, ¿qué tipo de error es?`}
          </p>
          <div className="fichas">
            {botonesTipo.map(({ tipo, texto }) => (
              <button
                key={tipo}
                type="button"
                className={estado.pista === tipo ? 'ficha ficha-pista' : 'ficha'}
                disabled={estado.linea === null || (estado.pista !== null && estado.pista !== tipo)}
                onClick={() => dispatch({ tipo: 'responder', error: tipo })}
              >
                {texto}
              </button>
            ))}
          </div>
        </section>
      )}

      {!hardcore && !(respuesta && esUltimo) && (
        <footer className="partida-pie">
          <Boton variante="peligro" disabled={!puedeEmergencia} onClick={() => dispatch({ tipo: 'emergencia' })}>
            Emergencia
          </Boton>
        </footer>
      )}

      {saliendo && (
        <div className="globito-fondo">
          <div className="globito" role="dialog" aria-modal="true">
            <div>¿Seguro que quieres salir? Vas a perder el avance de este nivel</div>
            <div className="salir-botones">
              <Boton onClick={() => setSaliendo(false)}>Seguir jugando</Boton>
              <Boton variante="peligro" onClick={() => navigate('/mapa')}>
                Salir
              </Boton>
            </div>
          </div>
        </div>
      )}

      {estado.fase === 'terminado' && (
        <Resultado
          nivel={nivel}
          siguiente={siguiente}
          siguientePasadoEnNormal={siguientePasadoEnNormal}
          guardado={guardado}
          errorGuardado={errorGuardado}
          onGuardar={volverAGuardar}
          hardcore={hardcore}
          historial={estado.historial}
          puntaje={estado.puntaje}
          aciertos={estado.aciertos}
          tiempoTotal={estado.tiempoTotal}
          vidas={estado.vidas}
          estrellas={estrellas(estado.vidas, estado.puntaje, hardcore)}
          onReintentar={onReintentar}
          onMapa={() => navigate('/mapa')}
        />
      )}

      {estado.globito && <Globito texto={textosAyuda[estado.globito]} onEntendido={cerrarGlobito} />}
    </div>
  )
}