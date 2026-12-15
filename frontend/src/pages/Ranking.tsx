import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Boton from '../components/Boton'
import Tarjeta from '../components/Tarjeta'
import { niveles } from '../data/niveles'
import { rankingDePrueba } from '../data/progreso'
import type { Modo } from '../types'
import '../styles/ranking.css'

function formatoTiempo(segundos: number) {
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`
}

export default function Ranking() {
  const navigate = useNavigate()
  const miCodigo = localStorage.getItem('codigo')
  const [modo, setModo] = useState<Modo>('normal')
  const [nivel, setNivel] = useState<number | null>(null) // (Leiner) null es el ranking general

  // (Leiner) por ahora con datos de prueba, luego sera GET /api/ranking?nivel=ID&modo=hardcore
  const filas = rankingDePrueba(modo, nivel)
  const hardcore = modo === 'hardcore'

  return (
    <div className={`pagina ranking ${hardcore ? 'ranking-hardcore' : ''}`}>
      <header className="ranking-cabecera">
        <h1>Ranking</h1>
        <Boton variante="secundario" onClick={() => navigate('/mapa')}>Volver al mapa</Boton>
      </header>

      <div className="ranking-filtros">
        {/* (Leiner) cada modo tiene su propio ranking */}
        <div className="ranking-grupo" role="group" aria-label="Modo">
          <button
            type="button"
            className="ranking-opcion"
            aria-pressed={!hardcore}
            onClick={() => setModo('normal')}
          >
            Normal
          </button>
          <button
            type="button"
            className="ranking-opcion ranking-opcion-hardcore"
            aria-pressed={hardcore}
            onClick={() => setModo('hardcore')}
          >
            Hardcore
          </button>
        </div>

        <div className="ranking-grupo" role="group" aria-label="Nivel">
          <button type="button" className="ranking-opcion" aria-pressed={nivel === null} onClick={() => setNivel(null)}>
            General
          </button>
          {niveles.map((n) => (
            <button
              key={n.id}
              type="button"
              className="ranking-opcion"
              aria-pressed={nivel === n.id}
              onClick={() => setNivel(n.id)}
              title={n.materia}
            >
              {n.lenguaje}
            </button>
          ))}
        </div>
      </div>

      <Tarjeta className="ranking-tabla-caja">
        <h2>
          {nivel === null ? 'Top 10 general' : `Top 10 · ${niveles.find((n) => n.id === nivel)?.materia}`}
          {hardcore && <span className="ranking-etiqueta">Hardcore</span>}
        </h2>

        {filas.length === 0 ? (
          <p className="ranking-vacio">Todavía nadie ha jugado {nivel === null ? 'este modo' : 'este nivel en este modo'}.</p>
        ) : (
          <table className="ranking-tabla">
            <thead>
              <tr>
                <th>#</th>
                <th>Jugador</th>
                <th className="ranking-numero">Puntaje</th>
                <th className="ranking-numero">Tiempo</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((fila) => (
                <tr key={fila.codigo} className={fila.codigo === miCodigo ? 'ranking-yo' : ''}>
                  <td>
                    <span className={`ranking-posicion ranking-posicion-${fila.posicion}`}>{fila.posicion}</span>
                  </td>
                  {/* (Leiner) solo el nombre: el codigo no se muestra para que nadie lo copie y juegue como otro */}
                  <td>
                    <strong>{fila.apodo}</strong>
                  </td>
                  <td className="ranking-numero ranking-puntaje">{fila.puntaje}</td>
                  <td className="ranking-numero">{formatoTiempo(fila.tiempo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* (Leiner) para que se entienda por que uno queda arriba de otro con el mismo puntaje */}
        <p className="ranking-nota">Si hay empate, va primero quien tardó menos y luego quien lo logró antes.</p>
      </Tarjeta>
    </div>
  )
}
