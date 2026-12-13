import Boton from './Boton'

interface Props {
  texto: string
  onEntendido: () => void
}

export default function Globito({ texto, onEntendido }: Props) {
  return (
    <div className="globito-fondo">
      <div className="globito" role="dialog">
        <div>{texto}</div>
        <Boton onClick={onEntendido}>Entendido</Boton>
      </div>
    </div>
  )
}
