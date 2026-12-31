import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

// (Jared) milisegundos que espero antes de mostrar el "cargando"
const ESPERA = 300

interface Props {
  children: ReactNode
  antes?: ReactNode
}

// (Jared) si la respuesta llega rapido no se muestra el "cargando", asi no parpadea en la pantalla
export default function CargandoSiTarda({ children, antes = null }: Props) {
  const [tarde, setTarde] = useState(false)

  useEffect(() => {
    const temporizador = setTimeout(() => setTarde(true), ESPERA)
    return () => clearTimeout(temporizador)
  }, [])

  return tarde ? children : antes
}
