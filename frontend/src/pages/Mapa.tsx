import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Boton from '../components/Boton'
import Estrellas from '../components/Estrellas'
import Globito from '../components/Globito'
import Tarjeta from '../components/Tarjeta'
import { progresoPrueba } from '../data/progreso'
import type { NivelProgreso } from '../types'
import '../styles/mapa.css'

// (Leiner) candado dibujado con svg, igual que los corazones, para que se vea igual en todas las compus
function Candado() {
  return (
    <svg className="mapa-candado" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" strokeWidth="3" />
      <rect x="4" y="11" width="16" height="11" rx="3" fill="currentColor" />
    </svg>
  )
}

export default function Mapa() {
  const navigate = useNavigate()
  const jugador = localStorage.getItem('codigo') ?? localStorage.getItem('apodo')
  const niveles = progresoPrueba
  const [hardcore, setHardcore] = useState(false)
  const [aviso, setAviso] = useState('')

  // (Leiner) el hardcore se puede activar cuando ya paso al menos un nivel en normal
  const hardcoreDisponible = niveles.some((n) => n.estrellas >= 1)

  function cambiarModo() {
    if (!hardcore && !hardcoreDisponible) {
      setAviso('Pasa un nivel en modo normal para desbloquear el hardcore')
      return
    }
    setHardcore(!hardcore)
  }

  function abierto(nivel: NivelProgreso) {
    return nivel.jugable && (hardcore ? nivel.hardcore.desbloqueado : nivel.desbloqueado)
  }

  // (Leiner) le dice al jugador que le falta para abrir el nivel
  function motivo(nivel: NivelProgreso) {
    if (!nivel.jugable) return 'Este nivel todavía no tiene retos'
    if (!hardcore) return `Gana una estrella en el nivel ${nivel.id - 1}`
    if (nivel.estrellas < 1) return 'Pasa este nivel en modo normal'
    return `Supera el nivel ${nivel.id - 1} en hardcore`
  }

  function jugar(nivel: NivelProgreso) {
    navigate(hardcore ? `/partida/${nivel.id}?modo=hardcore` : `/partida/${nivel.id}`)
  }

  return (
    <div className={`pagina mapa ${hardcore ? 'mapa-hardcore' : ''}`}>
      <header className="mapa-cabecera">
        <div>
          <h1>Mapa de la carrera</h1>
          {jugador && (
            <p className="mapa-jugador">
              Jugando como <strong>{jugador}</strong>
            </p>
          )}
        </div>
        <div className="mapa-acciones">
          <Boton variante="secundario" onClick={() => navigate('/')}>Inicio</Boton>
          <Boton variante="secundario" onClick={() => navigate('/ranking')}>Ranking</Boton>
        </div>
      </header>

      <div className="mapa-modo">
        <button
          type="button"
          role="switch"
          aria-checked={hardcore}
          className={`mapa-interruptor ${hardcoreDisponible ? '' : 'mapa-interruptor-cerrado'}`}
          onClick={cambiarModo}
        >
          <span className="mapa-riel">
            <span className="mapa-bolita" />
          </span>
          Modo hardcore
        </button>
        {hardcore && <span className="texto-suave">Un corazón, 10 segundos menos y sin Emergencia</span>}
      </div>

      <ol className="mapa-camino">
        {niveles.map((nivel, i) => {
          const libre = abierto(nivel)
          let color = ''
          if (!libre) color = 'mapa-circulo-bloqueado'
          else if (nivel.hardcore.superado) color = 'mapa-circulo-rojo' // (Leiner) superado en hardcore se pinta de rojo

          return (
            <li key={nivel.id} className={`mapa-nivel ${i % 2 === 0 ? 'mapa-izquierda' : 'mapa-derecha'}`}>
              <button
                type="button"
                className={`mapa-circulo ${color}`}
                disabled={!libre}
                onClick={() => jugar(nivel)}
                aria-label={`Nivel ${nivel.id}: ${nivel.materia}${libre ? '' : ', bloqueado'}`}
              >
                {libre ? nivel.id : <Candado />}
              </button>

              <Tarjeta className={`mapa-info ${libre ? '' : 'mapa-info-bloqueada'}`}>
                <span className="mapa-lenguaje">{nivel.lenguaje}</span>
                <h2>{nivel.materia}</h2>
                {!libre && <p className="mapa-estado">{motivo(nivel)}</p>}
                {libre && !hardcore && (
                  <div className="mapa-estado">
                    <Estrellas cantidad={nivel.estrellas} />
                    {nivel.puntaje > 0 && <span>{nivel.puntaje} pts</span>}
                  </div>
                )}
                {libre && hardcore && (
                  <p className="mapa-estado">
                    {nivel.hardcore.superado ? <strong className="mapa-superado">Superado</strong> : 'Sin superar'}
                    {nivel.hardcore.puntaje > 0 && <span> · {nivel.hardcore.puntaje} pts</span>}
                  </p>
                )}
              </Tarjeta>
            </li>
          )
        })}
      </ol>

      {aviso && <Globito texto={aviso} onEntendido={() => setAviso('')} />}
    </div>
  )
}
