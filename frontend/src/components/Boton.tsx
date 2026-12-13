import type { ButtonHTMLAttributes } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'primario' | 'secundario' | 'peligro'
}

export default function Boton({ variante = 'primario', className = '', ...resto }: Props) {
  return <button className={`boton boton-${variante} ${className}`} {...resto} />
}