import { useEffect, useReducer, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Boton from '../components/Boton'
import Corazones from '../components/Corazones'
import Globito from '../components/Globito'
import Resultado from '../components/Resultado'
import { niveles } from '../data/niveles'
import { progresoPrueba } from '../data/progreso'
import { retosPrueba } from '../data/retos'
import { RETOS_POR_PARTIDA, crearEstado, estrellas, multiplicador, nombreTipo, partidaReducer } from '../logica/partida'
import type { Ayuda } from '../logica/partida'
import type { TipoError } from '../types'
import '../styles/partida.css'

const textosAyuda: Record<Ayuda, string> = {
  linea: 'Toca la línea con el error y elige su tipo',
  corazones: 'Si pierdes los 3 corazones, pierdes el nivel',
  emergencia: '¡Se activó el botón de Emergencia! Te dice el tipo de error y te da 10 segundos, pero se te quita la racha',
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

function formatoTiempo(segundos: number) {
  const s = Math.max(segundos, 0)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function Partida() {
  const navigate = useNavigate()
  const { nivelId } = useParams()
  const [params] = useSearchParams()
  const hardcore = params.get('modo') === 'hardcore'
  const nivel = niveles.find((n) => n.id === Number(nivelId))

  // (Jared) por ahora los retos salen de data/retos.ts, al conectar se piden a /api/niveles/{id}/retos
  function nuevaPartida() {
    return crearEstado(
      retosPrueba.filter((r) => r.nivel_id === nivel?.id && r.hardcore === hardcore),
      nivel?.segundos ?? 0,
      hardcore,
      leerAyudasVistas(),
    )
  }

  const [estado, dispatch] = useReducer(partidaReducer, null, nuevaPartida)
  const [saliendo, setSaliendo] = useState(false)

  useEffect(() => {
    // (Jared) el tiempo tambien se pausa mientras pregunta si quiere salir
    if (estado.fase !== 'jugando' || estado.globito || saliendo) return
    const id = setInterval(() => dispatch({ tipo: 'tick' }), 1000)
    return () => clearInterval(id)
  }, [estado.fase, estado.globito, saliendo])

  // (Jared) si el nivel no existe o no tiene 5 retos en este modo no se puede jugar
  if (!nivel || estado.retos.length < RETOS_POR_PARTIDA) {
    return <Navigate to="/mapa" replace />
  }

  const reto = estado.retos[estado.indice]
  const lineas = reto.codigo.split('\n')
  const respuesta = estado.respuesta
  const esUltimo = estado.vidas === 0 || estado.indice === estado.retos.length - 1
  const puedeEmergencia = !estado.emergenciaUsada && estado.racha >= 3 && estado.fase === 'jugando'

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
            <Corazones vidas={estado.vidas} total={hardcore ? 1 : 3} />
          </div>
          <div className={estado.racha >= 2 ? 'dato dato-racha' : 'dato'}>Racha ×{multiplicador(estado.racha)}</div>
          <div className="dato">Reto {estado.indice + 1} de {estado.retos.length}</div>
          <div className="dato">{estado.puntaje} pts</div>
          <div className={estado.tiempo <= 10 ? 'dato dato-tiempo dato-urgente' : 'dato dato-tiempo'}>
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
          siguiente={niveles.find((n) => n.id === nivel.id + 1)}
          // (Jared) por ahora sale del progreso de prueba, al conectar viene de /api/progreso
          siguientePasadoEnNormal={(progresoPrueba.find((p) => p.id === nivel.id + 1)?.estrellas ?? 0) > 0}
          hardcore={hardcore}
          historial={estado.historial}
          puntaje={estado.puntaje}
          aciertos={estado.aciertos}
          tiempoTotal={estado.tiempoTotal}
          vidas={estado.vidas}
          estrellas={estrellas(estado.vidas, estado.puntaje, hardcore)}
          onReintentar={() => dispatch({ tipo: 'reiniciar', estado: nuevaPartida() })}
          onMapa={() => navigate('/mapa')}
        />
      )}

      {estado.globito && <Globito texto={textosAyuda[estado.globito]} onEntendido={cerrarGlobito} />}
    </div>
  )
}