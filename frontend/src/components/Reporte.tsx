import { useState } from 'react'
import Boton from './Boton'
import '../styles/reporte.css'

interface Props {
  retoId: number
  reportado: boolean
  onReportado: () => void
}

const MAX_REPORTE = 300

// (Jared) el reporte va aparte del resultado para que se pueda conectar sin tocar Resultado.tsx
export default function Reporte({ retoId, reportado, onReportado }: Props) {
  const [escribiendo, setEscribiendo] = useState(false)
  const [texto, setTexto] = useState('')

  function enviar() {
    // (Jared) por ahora solo se marca como reportado, falta mandarlo a POST /api/reportes
    onReportado()
    setEscribiendo(false)
    setTexto('')
  }

  if (reportado) {
    return (
      <div className="reporte">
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
      </div>
    )
  }

  if (!escribiendo) {
    return (
      <div className="reporte">
        <p>
          ¿Este reto es confuso?{' '}
          <button type="button" className="reporte-enlace" onClick={() => setEscribiendo(true)}>
            Reportar reto
          </button>
        </p>
      </div>
    )
  }

  return (
    <div className="reporte">
      <textarea
        id={`reporte-${retoId}`}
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
        <Boton variante="secundario" disabled={texto.trim() === ''} onClick={enviar}>
          Enviar
        </Boton>
      </div>
    </div>
  )
}