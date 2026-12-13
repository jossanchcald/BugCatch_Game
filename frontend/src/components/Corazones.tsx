interface Props {
  vidas: number
  total?: number
}

export default function Corazones({ vidas, total = 3 }: Props) {
  return (
    <span className="corazones" aria-label={`${vidas} de ${total} corazones`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < vidas ? 'corazon-lleno' : 'corazon-vacio'}>♥</span>
      ))}
    </span>
  )
}
