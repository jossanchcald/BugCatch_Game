import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Boton from '../components/Boton'
import logo from '../assets/logo.svg'
import '../styles/inicio.css'

const formatoCodigo = /^[^#\s]{1,30}#\d{4}$/ //Regex para estandar de usuarios

export default function Inicio() {
  const navigate = useNavigate()
  const [guardado, setGuardado] = useState(() => localStorage.getItem('codigo') ?? localStorage.getItem('apodo'))
  const [texto, setTexto] = useState('')
  const [error, setError] = useState('')

  function jugar(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const valor = texto.trim()

    if (valor === '') {
      setError('Escribe tu usuario para empezar')
      return
    }

    // (Jared) si trae # es el codigo de alguien que ya jugo, si no es un usuario nuevo
    if (valor.includes('#')) {
      if (!formatoCodigo.test(valor)) {
        setError('El código debe verse así: apodo#1234')
        return
      }
      localStorage.setItem('codigo', valor)
      localStorage.removeItem('apodo')
    } else {
      if (valor.length > 30) {
        setError('El usuario puede tener máximo 30 caracteres')
        return
      }
      localStorage.setItem('apodo', valor)
      localStorage.removeItem('codigo')
    }

    navigate('/mapa')
  }

  function cambiarJugador() {
    localStorage.removeItem('codigo')
    localStorage.removeItem('apodo')
    setGuardado(null)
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
            <Boton className="inicio-jugar" onClick={() => navigate('/mapa')}>Continuar</Boton>
            <button type="button" className="inicio-enlace" onClick={cambiarJugador}>No soy yo</button>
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
            <Boton type="submit" className="inicio-jugar">Jugar</Boton>
          </form>
        )}

        <div className="inicio-extras">
          <Boton variante="secundario" onClick={() => navigate('/ranking')}>Ranking</Boton>
          <Boton variante="secundario" onClick={() => navigate('/gestion')}>Gestión de retos</Boton>
        </div>
      </div>
    </div>
  )
}