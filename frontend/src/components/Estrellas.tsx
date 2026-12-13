interface Props {
  cantidad: number
}

export default function Estrellas({ cantidad }: Props) {
  return (
    <span className="estrellas" aria-label={`${cantidad} de 3 estrellas`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < cantidad ? 'estrella-llena' : 'estrella-vacia'}>★</span>
      ))}
    </span>
  )
}
