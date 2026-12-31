import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ErrorApi, consultarApi, enviarApi } from '../api'
import Boton from '../components/Boton'
import CargandoSiTarda from '../components/CargandoSiTarda'
import logo from '../assets/logo.svg'
import type { Jugador } from '../types'
import '../styles/inicio.css'

// (Jared) mismas reglas que el backend: sin espacios ni / para que el codigo se pueda volver a escribir
const formatoApodo = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ_.-]{1,30}$/
const formatoCodigo = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ_.-]{1,30}#\d{4}$/

function mensajeDeError(e: ErrorApi) {
  if (e.estado === 404) return 'No encontramos ese código, revisa que esté bien escrito'
  if (e.estado === 422) return Object.values(e.errores)[0]?.[0] ?? e.message
  return e.message
}

export default function Inicio() {
  const navigate = useNavigate()
  const [guardado, setGuardado] = useState(() => localStorage.getItem('codigo'))
  const [texto, setTexto] = useState('')
  const [error, setError] = useState('')
  const [entrando, setEntrando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)

  function entrar(codigo: string) {
    localStorage.setItem('codigo', codigo)
    localStorage.removeItem('apodo')
    navigate('/mapa')
  }

  async function jugar(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (entrando) return
    const valor = texto.trim()

    if (valor === '') {
      setError('Escribe tu usuario para empezar')
      return
    }

    // (Jared) si trae # es el codigo de alguien que ya jugo, si no es un usuario nuevo
    const esCodigo = valor.includes('#')
    if (esCodigo && !formatoCodigo.test(valor)) {
      setError('El código debe verse así: apodo#1234')
      return
    }
    if (!esCodigo && valor.length > 30) {
      setError('El usuario puede tener máximo 30 caracteres')
      return
    }
    if (!esCodigo && !formatoApodo.test(valor)) {
      setError('Usa solo letras, números, guion bajo, punto o guion')
      return
    }

    setEntrando(true)
    try {
      if (esCodigo) {
        // (Jared) antes de dejarlo entrar reviso que ese codigo exista
        await consultarApi(`/progreso/${encodeURIComponent(valor)}`)
        entrar(valor)
      } else {
        const jugador = await enviarApi<Jugador>('/jugadores', { apodo: valor })
        entrar(jugador.codigo)
      }
    } catch (err) {
      setError(mensajeDeError(err as ErrorApi))
      setEntrando(false)
    }
  }

  async function continuar() {
    if (!guardado || entrando) return
    setEntrando(true)
    try {
      await consultarApi(`/progreso/${encodeURIComponent(guardado)}`)
      entrar(guardado)
    } catch (err) {
      const e = err as ErrorApi
      setEntrando(false)
      // (Jared) si ya no existe, por ejemplo despues de reiniciar la base, que vuelva a poner su usuario
      if (e.estado === 404) {
        cambiarJugador()
        setError('Tu código ya no existe, escribe tu usuario otra vez')
        return
      }
      setError(e.message)
    }
  }

  function cambiarJugador() {
    localStorage.removeItem('codigo')
    localStorage.removeItem('apodo')
    setGuardado(null)
    setConfirmando(false)
  }

  return (
    <div className="inicio">
      <div className="inicio-logo">
        <img src={logo} alt="" />
      </div>
      <h1>Caza el Bug ESPOL</h1>

      <div className="inicio-caja">
        {guardado ? (
          <div className="inicio-form">
            <p className="inicio-saludo">Hola de nuevo, <strong>{guardado}</strong></p>
            {error && <span className="inicio-error" role="alert">{error}</span>}
            <Boton className="inicio-jugar" onClick={continuar} disabled={entrando}>
              {entrando ? <CargandoSiTarda antes="Continuar">Entrando...</CargandoSiTarda> : 'Continuar'}
            </Boton>
            <button type="button" className="inicio-enlace" onClick={() => setConfirmando(true)} disabled={entrando}>
              No soy yo
            </button>
          </div>
        ) : (
          <form className="inicio-form" onSubmit={jugar}>
            <label htmlFor="apodo">Ingresa tu usuario</label>
            <input
              id="apodo"
              className={error ? 'campo campo-error' : 'campo'}
              placeholder="ej. jared_dev"
              value={texto}
              aria-invalid={error !== ''}
              onChange={(e) => {
                setTexto(e.target.value)
                setError('')
              }}
            />
            {error && <span className="inicio-error" role="alert">{error}</span>}
            <span className="inicio-ayuda">¿Ya has jugado? Escribe tu código, ej. jared_dev#0427</span>
            <Boton type="submit" className="inicio-jugar" disabled={entrando}>
              {entrando ? <CargandoSiTarda antes="Jugar">Entrando...</CargandoSiTarda> : 'Jugar'}
            </Boton>
          </form>
        )}

        {confirmando && (
          <div className="globito-fondo">
            <div className="globito" role="dialog" aria-modal="true">
              <div>
                ¿Seguro? Para volver a entrar como <strong>{guardado}</strong> vas a necesitar este código
              </div>
              <div className="inicio-confirmar-botones">
                <Boton onClick={() => setConfirmando(false)}>Soy yo</Boton>
                <Boton variante="peligro" onClick={cambiarJugador}>
                  Cambiar
                </Boton>
              </div>
            </div>
          </div>
        )}

        <div className="inicio-extras">
          <Boton variante="secundario" onClick={() => navigate('/ranking')}>Ranking</Boton>
          <Boton variante="secundario" onClick={() => navigate('/gestion')}>Gestión de retos</Boton>
        </div>
      </div>
    </div>
  )
}