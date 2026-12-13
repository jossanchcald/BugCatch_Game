import type { HTMLAttributes } from 'react'

export default function Tarjeta({ className = '', ...resto }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`tarjeta ${className}`} {...resto} />
}