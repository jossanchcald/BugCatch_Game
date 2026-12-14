import { useEffect, useRef, useState } from 'react'
import Boton from './Boton'
import Corazones from './Corazones'
import Estrellas from './Estrellas'
import { nombreTipo } from '../logica/partida'
import type { Jugada } from '../logica/partida'
import type { Nivel } from '../types'
import '../styles/resultado.css'

interface Props {
  nivel: Nivel
  siguiente: Nivel | undefined
  siguientePasadoEnNormal: boolean
  hardcore: boolean
  historial: Jugada[]
  puntaje: number
  aciertos: number
  tiempoTotal: number
  vidas: number
  estrellas: number
  onReintentar: () => void
  onMapa: () => void
}

const MAX_REPORTE = 200

function Flecha({ girar = false }: { girar?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={girar ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M6 3l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function formatoTiempo(segundos: number) {
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`
}

export default function Resultado(props: Props) {
  const { nivel, siguiente, hardcore, historial, vidas } = props
  const [actual, setActual] = useState(0)
  const [escribiendo, setEscribiendo] = useState(false)
  const [texto, setTexto] = useState('')
  const [reportados, setReportados] = useState<number[]>([])
  const codigoRef = useRef<HTMLDivElement>(null)

  const perdio = vidas === 0
  // (Jared) en vez de explicar las reglas le digo cuanto le falta para la siguiente estrella
  const meta = props.estrellas === 1 ? 500 : 750
  const mostrarMeta = !hardcore && !perdio && props.estrellas < 3
  const jugada = historial[actual]
  const reto = jugada.reto
  const lineas = reto.codigo.split('\n')

  // (Jared) al cambiar de reto el cuadro del codigo se mueve hasta la linea del error
  useEffect(() => {
    const caja = codigoRef.current
    const linea = caja?.querySelector<HTMLElement>('.mini-correcta')
    if (caja && linea) {
      caja.scrollTop = linea.offsetTop - caja.clientHeight / 2 + linea.clientHeight / 2
    }
  }, [actual])

  function irA(indice: number) {
    setActual(indice)
    setEscribiendo(false)
    setTexto('')
  }

  function enviarReporte() {
    // (Jared) por ahora solo se marca como reportado, al conectar se manda al backend de reportes
    setReportados([...reportados, reto.id])
    setEscribiendo(false)
    setTexto('')
  }

  function claseLinea(numero: number) {
    if (numero === reto.linea_error) return 'mini-linea mini-correcta'
    if (numero === jugada.linea) return 'mini-linea mini-incorrecta'
    return 'mini-linea'
  }

  return (
    <div className="resultado-fondo">
      <div className="resultado" role="dialog" aria-modal="true" aria-labelledby="resultado-titulo">
        <section className="tarjeta resultado-resumen">
          <div className="resultado-centro">
            <h2 id="resultado-titulo">{perdio ? 'Perdiste el nivel' : `Fin del nivel ${nivel.id}`}</h2>

            {hardcore && !perdio ? (
              <div className="sello-hardcore">Hardcore superado</div>
            ) : (
              !hardcore && <Estrellas cantidad={props.estrellas} />
            )}

            <p className="resultado-puntaje">
              Puntaje: <strong>{props.puntaje}</strong>
            </p>

            <div className="resultado-datos">
              <span>
                {props.aciertos} de {historial.length} aciertos
              </span>
              <span>{formatoTiempo(props.tiempoTotal)} min</span>
              <Corazones vidas={vidas} total={hardcore ? 1 : 3} />
            </div>

            {mostrarMeta && (
              <p className="resultado-meta">
                Te faltan <strong>{meta - props.puntaje} puntos</strong> para la {props.estrellas === 1 ? 'segunda' : 'tercera'}{' '}
                estrella
              </p>
            )}

            {perdio && (
              <div className="resultado-aviso">
                <p>Vuelve a intentarlo para pasar el nivel</p>
              </div>
            )}
            {!perdio && !hardcore && siguiente && (
              <div className="resultado-aviso">
                <span className="resultado-circulo">{siguiente.id}</span>
                <p>
                  <span>¡Nivel desbloqueado!</span>
                  <strong>{siguiente.materia}</strong>
                </p>
              </div>
            )}
            {/* (Jared) el hardcore del siguiente nivel tambien pide haberlo pasado en normal */}
            {!perdio && hardcore && siguiente && props.siguientePasadoEnNormal && (
              <div className="resultado-aviso">
                <span className="resultado-circulo circulo-hardcore">{siguiente.id}</span>
                <p>
                  <span>¡Hardcore desbloqueado!</span>
                  <strong>{siguiente.materia}</strong>
                </p>
              </div>
            )}
            {!perdio && hardcore && siguiente && !props.siguientePasadoEnNormal && (
              <div className="resultado-aviso">
                <span className="resultado-circulo circulo-bloqueado">{siguiente.id}</span>
                <p>Pasa el nivel {siguiente.id} en modo normal para desbloquear su hardcore</p>
              </div>
            )}
          </div>

          <div className="resultado-botones">
            <Boton onClick={props.onReintentar}>Reintentar</Boton>
            <Boton variante="secundario" onClick={props.onMapa}>
              Volver al mapa
            </Boton>
          </div>
        </section>

        <section className="tarjeta repaso">
          <div className="repaso-navegacion">
            <button
              type="button"
              className="repaso-flecha"
              onClick={() => irA(actual - 1)}
              disabled={actual === 0}
              aria-label="Reto anterior"
            >
              <Flecha girar />
            </button>
            <div className="repaso-centro">
              <div className="repaso-bolitas">
                {historial.map((j, i) => (
                  <button
                    key={j.reto.id}
                    type="button"
                    className={`bolita ${j.correcta ? 'bolita-bien' : 'bolita-mal'} ${i === actual ? 'bolita-actual' : ''}`}
                    onClick={() => irA(i)}
                    aria-label={`Reto ${i + 1}, ${j.correcta ? 'acertaste' : 'fallaste'}`}
                  />
                ))}
              </div>
              <p className="repaso-numero">
                Reto {actual + 1} de {historial.length}
              </p>
            </div>
            <button
              type="button"
              className="repaso-flecha"
              onClick={() => irA(actual + 1)}
              disabled={actual === historial.length - 1}
              aria-label="Reto siguiente"
            >
              <Flecha />
            </button>
          </div>

          <div className="mini-codigo" ref={codigoRef}>
            {lineas.map((linea, i) => (
              <div key={i} className={claseLinea(i + 1)}>
                <span className="mini-numero">{i + 1}</span>
                <code>{linea || ' '}</code>
              </div>
            ))}
          </div>

          <p className="repaso-solucion">
            Línea {reto.linea_error}, error {nombreTipo[reto.tipo_error]}
          </p>
          {jugada.porTiempo && <p className="repaso-nota">No respondiste a tiempo</p>}
          <p className="repaso-explicacion">{reto.explicacion}</p>

          <div className="reporte">
            {reportados.includes(reto.id) ? (
              <p className="reporte-hecho">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path
                    d="M3 8.5l3.2 3L13 4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Ya reportaste este reto
              </p>
            ) : escribiendo ? (
              <>
                <textarea
                  className="campo reporte-texto"
                  maxLength={MAX_REPORTE}
                  rows={2}
                  placeholder="¿Qué te pareció confuso?"
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                />
                <div className="reporte-acciones">
                  <span className="reporte-contador">
                    {texto.length}/{MAX_REPORTE}
                  </span>
                  <button type="button" className="reporte-enlace" onClick={() => setEscribiendo(false)}>
                    Cancelar
                  </button>
                  <Boton variante="secundario" disabled={texto.trim() === ''} onClick={enviarReporte}>
                    Enviar
                  </Boton>
                </div>
              </>
            ) : (
              <p>
                ¿Este reto es confuso?{' '}
                <button type="button" className="reporte-enlace" onClick={() => setEscribiendo(true)}>
                  Reportar reto
                </button>
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}