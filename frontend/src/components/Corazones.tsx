interface Props {
  vidas: number
  total?: number
}

export default function Corazones({ vidas, total = 3 }: Props) {
  return (
    <span className="corazones" aria-label={`${vidas} de ${total} corazones`}>
      {Array.from({ length: total }, (_, i) => (
        // (Jared) el corazon se dibuja con svg para que se vea igual en cualquier computadora
        <svg key={i} className={i < vidas ? 'corazon-lleno' : 'corazon-vacio'} width="1.1em" height="1.1em" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 21.2C11.4 20.7 2.5 14.6 2.5 8.4 2.5 5.3 4.9 3 7.8 3c1.8 0 3.3.9 4.2 2.3C12.9 3.9 14.4 3 16.2 3c2.9 0 5.3 2.3 5.3 5.4 0 6.2-8.9 12.3-9.5 12.8z"
            fill="currentColor"
            stroke="var(--contorno)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  )
}