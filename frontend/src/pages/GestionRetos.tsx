import { useEffect, useState } from 'react'
import type { ChangeEvent, SubmitEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Boton from '../components/Boton'
import Tarjeta from '../components/Tarjeta'
import '../styles/gestion.css'
import { niveles } from '../data/niveles'
import { retosPrueba } from '../data/retos'
import type { Reto, TipoError } from '../types'

// (Josue) clave de prueba mientras no conectamos con el backend, la clave real vive solo en el servidor
const CLAVE_PRUEBA = '12345'

// (Josue) opciones de los selects, salen de los niveles para no escribirlas dos veces
const lenguajes = [...new Set(niveles.map((n) => n.lenguaje))]
const tipos: { valor: TipoError; texto: string }[] = [
  { valor: 'lexico', texto: 'Léxico' },
  { valor: 'sintactico', texto: 'Sintáctico' },
  { valor: 'semantico', texto: 'Semántico' },
]
const modos = [
  { valor: 'normal', texto: 'Normal' },
  { valor: 'hardcore', texto: 'Hardcore' },
] 




export default function GestionRetos() {
  const navigate = useNavigate()
  const [autorizado, setAutorizado] = useState(() => sessionStorage.getItem('claveGestion') === CLAVE_PRUEBA)
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')

  const [retos, setRetos] = useState<Reto[]>(retosPrueba)
  const [nivelId, setNivelId] = useState('')
  const [lenguaje, setLenguaje] = useState('')
  const [codigo, setCodigo] = useState('')
  const [linea, setLinea] = useState('')
  const [tipo, setTipo] = useState<TipoError | ''>('')
  const [explicacion, setExplicacion] = useState('')
  const [modo, setModo] = useState('normal')
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [aviso, setAviso] = useState<{ texto: string } | null>(null)

  const [filtroNivel, setFiltroNivel] = useState('')
  const [filtroLenguaje, setFiltroLenguaje] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')
  const [filtroModo, setFiltroModo] = useState('')
  const [pagina, setPagina] = useState(1)
  const [porPagina, setPorPagina] = useState(10)
  const [retoAbierto, setRetoAbierto] = useState<Reto | null>(null)
  const [nuevoId, setNuevoId] = useState<number | null>(null)
  const [minimizada, setMinimizada] = useState<'formulario' | 'catalogo' | null>(null)

  // (Josue) el aviso se quita solo a los 5 segundos
  useEffect(() => {
    if (!aviso) return
    const temporizador = setTimeout(() => setAviso(null), 5000)
    return () => clearTimeout(temporizador)
  }, [aviso])

  // (Josue) la ventana de detalle se cierra con la tecla Escape
  useEffect(() => {
    if (!retoAbierto) return
    function alPresionar(e: KeyboardEvent) {
      if (e.key === 'Escape') setRetoAbierto(null)
    }
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [retoAbierto])

  // (Josue) el resaltado del reto nuevo se quita solo a los 5 segundos
  useEffect(() => {
    if (nuevoId === null) return
    const temporizador = setTimeout(() => setNuevoId(null), 5000)
    return () => clearTimeout(temporizador)
  }, [nuevoId])




  function entrar(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault() // (Josue) Evita que se recarge la pag al intentar ingresar, que es lo normal

    if (clave.trim() === '') {
      setError('Escribe la clave de acceso')
      return
    }

    if (clave !== CLAVE_PRUEBA) {
      setError('Clave de acceso incorrecta')
      return
    }

    sessionStorage.setItem('claveGestion', clave)
    setAutorizado(true)
  }

  function cerrarAcceso() {
    sessionStorage.removeItem('claveGestion')
    setClave('')
    setAutorizado(false)
  }

  // (Josue) borra el error de un campo cuando el usuario lo vuelve a editar
  function limpiar(campo: string) {
    setErrores((previos) => {
      const nuevos = { ...previos }
      delete nuevos[campo]
      return nuevos
    })
  }

  // (Josue) al elegir un nivel se llena solo el lenguaje que le corresponde
  function cambiarNivel(valor: string) {
    setNivelId(valor)
    const nivel = niveles.find((n) => n.id === Number(valor))
    setLenguaje(nivel ? nivel.lenguaje : '')
    limpiar('nivel')
    limpiar('lenguaje')
  }

  // (Josue) al elegir un lenguaje se llena solo el nivel que le corresponde
  function cambiarLenguaje(valor: string) {
    setLenguaje(valor)
    const nivel = niveles.find((n) => n.lenguaje === valor)
    setNivelId(nivel ? String(nivel.id) : '')
    limpiar('nivel')
    limpiar('lenguaje')
  }

  // (Josue) al escribir, un cambio que pase de 30 lineas no se acepta, al pegar, se corta en la linea 30
  function cambiarCodigo(e: ChangeEvent<HTMLTextAreaElement>) {
    const texto = e.target.value
    const lineas = texto.split(/\r?\n/)

    if (lineas.length <= 30) {
      setCodigo(texto)
      limpiar('codigo')
      return
    }

    if ((e.nativeEvent as InputEvent).inputType === 'insertFromPaste') {
      setCodigo(lineas.slice(0, 30).join('\n'))
      limpiar('codigo')
    }
  }

  // (Josue) mismas reglas que el backend, devuelve un objeto con un mensaje por cada campo que falla
  function validar() {
    const nuevos: Record<string, string> = {}
    const nivel = niveles.find((n) => n.id === Number(nivelId))
    const totalLineas = codigo.split(/\r?\n/).length
    const numeroLinea = Number(linea)

    if (!nivel) nuevos.nivel = 'Elige un nivel'

    if (lenguaje === '') nuevos.lenguaje = 'Elige un lenguaje'
    else if (nivel && nivel.lenguaje !== lenguaje) nuevos.lenguaje = `El lenguaje de este nivel es ${nivel.lenguaje}`

    if (codigo.trim() === '') nuevos.codigo = 'Escribe el código del reto'
    else if (totalLineas > 30) nuevos.codigo = 'El código no puede tener más de 30 líneas'

    if (linea.trim() === '' || !Number.isInteger(numeroLinea) || numeroLinea < 1) {
      nuevos.linea = 'Línea no válida'
    } else if (codigo.trim() !== '' && numeroLinea > totalLineas) {
      nuevos.linea = `Máximo ${totalLineas}`
    }

    if (tipo === '') nuevos.tipo = 'Elige el tipo de error'

    if (explicacion.trim() === '') nuevos.explicacion = 'Escribe la explicación'
    else if (explicacion.length > 300) nuevos.explicacion = 'La explicación no puede pasar de 300 caracteres'

    return nuevos
  }

  function guardar(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const nuevos = validar()
    setErrores(nuevos)

    if (Object.keys(nuevos).length > 0) {
      return
    }

    if (minimizada === 'catalogo') setMinimizada(null)

    const nuevoReto: Reto = {
      id: Math.max(0, ...retos.map((r) => r.id)) + 1,
      nivel_id: Number(nivelId),
      hardcore: modo === 'hardcore',
      lenguaje,
      codigo,
      linea_error: Number(linea),
      tipo_error: tipo as TipoError,
      explicacion: explicacion.trim(),
    }

    setRetos([...retos, nuevoReto])
    setNivelId('')
    setLenguaje('')
    setCodigo('')
    setLinea('')
    setTipo('')
    setExplicacion('')
    setModo('normal')
    setAviso({ texto: 'Reto guardado correctamente' })

    // (Josue) se limpian los filtros y se salta a la pagina del reto nuevo para poder verlo
    limpiarFiltros()
    setPagina(Math.ceil((retos.length + 1) / porPagina))
    setNuevoId(nuevoReto.id)
    setAviso({ texto: `Reto #${nuevoReto.id} guardado correctamente` })
  }

  function cambiarFiltroNivel(valor: string) {
    setFiltroNivel(valor)
    const nivel = niveles.find((n) => n.id === Number(valor))
    setFiltroLenguaje(nivel ? nivel.lenguaje : '')
    setPagina(1)
  }

  function cambiarFiltroLenguaje(valor: string) {
    setFiltroLenguaje(valor)
    const nivel = niveles.find((n) => n.lenguaje === valor)
    setFiltroNivel(nivel ? String(nivel.id) : '')
    setPagina(1)
  }

  function cambiarFiltroTipo(valor: string) {
    setFiltroTipo(valor)
    setPagina(1)
  }

  function cambiarFiltroModo(valor: string) {
    setFiltroModo(valor)
    setPagina(1)
  }

  function limpiarFiltros() {
    setFiltroNivel('')
    setFiltroLenguaje('')
    setFiltroTipo('')
    setFiltroModo('')
    setPagina(1)
  }

  function cambiarPorPagina(cantidad: number) {
    setPorPagina(cantidad)
    setPagina(1)
  }




  // (Josue) ayudas para no repetir la clase y el mensaje de error en cada campo
  const clase = (campo: string) => (errores[campo] ? 'campo campo-error' : 'campo')
  const mensaje = (campo: string) => errores[campo] && <span className="gestion-error" role="alert">{errores[campo]}</span>
  const numLineas = codigo.split(/\r?\n/).length

  // (Josue) un reto se muestra solo si cumple todos los filtros que esten elegidos
  const retosFiltrados = retos.filter(
    (r) =>
      (filtroNivel === '' || r.nivel_id === Number(filtroNivel)) &&
      (filtroLenguaje === '' || r.lenguaje === filtroLenguaje) &&
      (filtroTipo === '' || r.tipo_error === filtroTipo) &&
      (filtroModo === '' || (filtroModo === 'hardcore') === r.hardcore),
  )
  const hayFiltros = filtroNivel !== '' || filtroLenguaje !== '' || filtroTipo !== '' || filtroModo !== ''
  const textoTipo = (t: TipoError) => tipos.find((x) => x.valor === t)?.texto ?? t
  
  // (Josue) paginacion: se parte la lista filtrada en trozos del tamaño elegido
  const totalPaginas = Math.max(1, Math.ceil(retosFiltrados.length / porPagina))
  const paginaActual = Math.min(pagina, totalPaginas)
  const inicio = (paginaActual - 1) * porPagina
  const retosPagina = retosFiltrados.slice(inicio, inicio + porPagina)
  const desde = retosFiltrados.length === 0 ? 0 : inicio + 1
  const hasta = inicio + retosPagina.length
  const nivelAbierto = retoAbierto ? niveles.find((n) => n.id === retoAbierto.nivel_id) : undefined

  const clasePanel = (panel: 'formulario' | 'catalogo') => minimizada === panel ? 'gestion-panel gestion-panel-min' : 'gestion-panel'




  // (Josue) mientras no se escriba la clave correcta solo se ve esta pantalla
  if (!autorizado) {
    return (
      <div className="pagina gestion-clave">
        <Tarjeta className="gestion-clave-caja">
          <h1>Gestión de retos</h1>
          <form onSubmit={entrar}>
            <label htmlFor="clave">Clave de acceso</label>
            <input
              id="clave"
              type="password"
              className={error ? 'campo campo-error' : 'campo'}
              value={clave}
              aria-invalid={error !== ''}
              onChange={(e) => {
                setClave(e.target.value)
                setError('')
              }}
            />
            {error && <span className="gestion-error" role="alert">{error}</span>}
            <div className="gestion-botones">
              <Boton type="submit">Entrar</Boton>
              <Boton type="button" variante="peligro" onClick={() => navigate('/')}>Volver</Boton>
            </div>
          </form>
        </Tarjeta>
      </div>
    )
  }




  return (
    <div className="pagina gestion-pagina">
      {aviso && (
        <div className="gestion-aviso" role="status">
          {aviso.texto}
          <button type="button" className="gestion-aviso-cerrar" aria-label="Cerrar aviso" onClick={() => setAviso(null)}>×</button>
        </div>
      )}

      <div className="gestion-encabezado">
        <h1>Gestión de retos</h1>
        <div id="botones-acciones-gestion">
          <Boton type="button" variante="secundario" onClick={() => navigate('/')}>Volver al inicio</Boton>
          <Boton type="button" variante="peligro" onClick={cerrarAcceso}>Cerrar sesión</Boton>
        </div>
      </div>

      <div className="gestion-grid">
        <Tarjeta className={clasePanel('formulario')}>
          <div className="gestion-panel-franja">
            <button type="button" className="gestion-mini" aria-label="Mostrar crear reto" aria-expanded={false} onClick={() => setMinimizada(null)}>»</button>
            <span className="gestion-panel-titulo">Crear reto</span>
          </div>

          <div className="gestion-panel-contenido">
            <div className="gestion-panel-cabecera">
              <h2>Crear reto</h2>
              <button type="button" className="gestion-mini gestion-panel-minimizar" aria-expanded={true} onClick={() => setMinimizada('formulario')}>—</button>
            </div>

            <form className="gestion-form" onSubmit={guardar} noValidate>
              <div className="gestion-celda">
                <label htmlFor="nivel">Nivel</label>
                <select id="nivel" className={clase('nivel')} value={nivelId} onChange={(e) => cambiarNivel(e.target.value)}>
                  <option value="">Elige un nivel</option>
                  {niveles.map((n) => (
                    <option key={n.id} value={n.id}>{n.id}. {n.materia}</option>
                  ))}
                </select>
                {mensaje('nivel')}
              </div>

              <div className="gestion-fila gestion-fila-2">
                <div className="gestion-celda">
                  <label htmlFor="lenguaje">Lenguaje</label>
                  <select id="lenguaje" className={clase('lenguaje')} value={lenguaje} onChange={(e) => cambiarLenguaje(e.target.value)}>
                    <option value="">Elige un lenguaje</option>
                    {lenguajes.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                  {mensaje('lenguaje')}
                </div>
                <div className="gestion-celda">
                  <label htmlFor="modo">Modo de juego</label>
                  <select
                    id="modo"
                    className="campo"
                    value={modo}
                    onChange={(e) => {
                      setModo(e.target.value)
                      limpiar('modo')
                    }}
                  >
                    {modos.map((m) => (
                      <option key={m.valor} value={m.valor}>{m.texto}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="gestion-celda">
                <label htmlFor="codigo">Código</label>
                <div className={errores.codigo ? 'gestion-editor gestion-editor-error' : 'gestion-editor'}>
                  <div className="gestion-numeros" aria-hidden="true">
                    {Array.from({ length: numLineas }, (_, i) => (
                      <div key={i}>{i + 1}</div>
                    ))}
                  </div>
                  <textarea
                    id="codigo"
                    wrap="off"
                    spellCheck={false}
                    className="gestion-codigo"
                    style={{ height: Math.max(numLineas, 8) * 22 + 32 }}
                    value={codigo}
                    onChange={cambiarCodigo}
                  />
                </div>
                <div className="gestion-pie">
                  {mensaje('codigo')}
                  <span className={numLineas >= 30 ? 'gestion-contador gestion-contador-excedido' : 'gestion-contador'}>
                    {numLineas} / 30 líneas
                  </span>
                </div>
              </div>

              <div className="gestion-fila gestion-fila-linea">
                <div className="gestion-celda">
                  <label htmlFor="linea">Línea del error</label>
                  <input
                    id="linea"
                    type="number"
                    min={1}
                    max={30}
                    className={clase('linea')}
                    value={linea}
                    onChange={(e) => {
                      setLinea(e.target.value)
                      limpiar('linea')
                    }}
                  />
                  {mensaje('linea')}
                </div>
                <div className="gestion-celda">
                  <label htmlFor="tipo">Tipo de error</label>
                  <select
                    id="tipo"
                    className={clase('tipo')}
                    value={tipo}
                    onChange={(e) => {
                      setTipo(e.target.value as TipoError | '')
                      limpiar('tipo')
                    }}
                  >
                    <option value="">Elige el tipo</option>
                    {tipos.map((t) => (
                      <option key={t.valor} value={t.valor}>{t.texto}</option>
                    ))}
                  </select>
                  {mensaje('tipo')}
                </div>
              </div>

              <div className="gestion-celda">
                <label htmlFor="explicacion">Explicación</label>
                <textarea
                  id="explicacion"
                  rows={3}
                  maxLength={300}
                  className={clase('explicacion')}
                  value={explicacion}
                  onChange={(e) => {
                    setExplicacion(e.target.value)
                    limpiar('explicacion')
                  }}
                />
                <div className="gestion-pie">
                  {mensaje('explicacion')}
                  <span className={explicacion.length >= 300 ? 'gestion-contador gestion-contador-excedido' : 'gestion-contador'}>
                    {explicacion.length} / 300
                  </span>
                </div>
              </div>

              <div className="gestion-botones">
                <Boton type="submit">Guardar reto</Boton>
              </div>
            </form>
          </div>
        </Tarjeta>

        <Tarjeta className={clasePanel('catalogo')}>
          <div className="gestion-panel-franja">
            <button type="button" className="gestion-mini" aria-label="Mostrar catálogo de retos" aria-expanded={false} onClick={() => setMinimizada(null)}>«</button>
            <span className="gestion-panel-titulo">Catálogo de retos</span>
          </div>

          <div className="gestion-panel-contenido">
            <div className="gestion-panel-cabecera">
              <h2>Catálogo de retos</h2>
              <button type="button" className="gestion-mini gestion-panel-minimizar" aria-expanded={true} onClick={() => setMinimizada('catalogo')}>—</button>
            </div>

            <div className="gestion-filtros">
              <div className="gestion-celda">
                <label htmlFor="filtro-nivel">Nivel</label>
                <select id="filtro-nivel" className="campo" value={filtroNivel} onChange={(e) => cambiarFiltroNivel(e.target.value)}>
                  <option value="">Todos</option>
                  {niveles.map((n) => (
                    <option key={n.id} value={n.id}>Nivel {n.id}</option>
                  ))}
                </select>
              </div>
              <div className="gestion-celda">
                <label htmlFor="filtro-lenguaje">Lenguaje</label>
                <select id="filtro-lenguaje" className="campo" value={filtroLenguaje} onChange={(e) => cambiarFiltroLenguaje(e.target.value)}>
                  <option value="">Todos</option>
                  {lenguajes.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div className="gestion-celda">
                <label htmlFor="filtro-tipo">Tipo de error</label>
                <select id="filtro-tipo" className="campo" value={filtroTipo} onChange={(e) => cambiarFiltroTipo(e.target.value)}>
                  <option value="">Todos</option>
                  {tipos.map((t) => (
                    <option key={t.valor} value={t.valor}>{t.texto}</option>
                  ))}
                </select>
              </div>
              <div className="gestion-celda">
                <label htmlFor="filtro-modo">Modo</label>
                <select id="filtro-modo" className="campo" value={filtroModo} onChange={(e) => cambiarFiltroModo(e.target.value)}>
                  <option value="">Todos</option>
                  {modos.map((m) => (
                    <option key={m.valor} value={m.valor}>{m.texto}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="gestion-resumen">
              <span>
                Mostrando {desde}–{hasta} de {retosFiltrados.length} retos
                {hayFiltros && ` (${retos.length} en total)`}
              </span>
              <div className="gestion-resumen-acciones">
                {hayFiltros && (
                  <button type="button" className="gestion-enlace" onClick={limpiarFiltros}>Limpiar filtros</button>
                )}
                <div className="gestion-tamanos" role="group" aria-label="Retos por página">
                  <span>Por página</span>
                  {[10, 25, 50].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={n === porPagina ? 'gestion-mini gestion-mini-activo' : 'gestion-mini'}
                      aria-pressed={n === porPagina}
                      onClick={() => cambiarPorPagina(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {retosFiltrados.length === 0 ? (
              <p className="gestion-vacio">No hay retos con esos filtros</p>
            ) : (
              <>
                <div className="gestion-tabla-caja">
                  <table className="gestion-tabla">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Nivel</th>
                        <th>Lenguaje</th>
                        <th>Tipo</th>
                        <th>Modo</th>
                        <th aria-label="Acciones" />
                      </tr>
                    </thead>
                    <tbody>
                      {retosPagina.map((r, i) => (
                        <tr key={r.id} className={r.id === nuevoId ? 'gestion-fila-nueva' : undefined} onClick={() => setRetoAbierto(r)}>
                          <td>{inicio + i + 1}</td>
                          <td>{r.nivel_id}</td>
                          <td>{r.lenguaje}</td>
                          <td>{textoTipo(r.tipo_error)}</td>
                          <td>
                            <span className={r.hardcore ? 'gestion-modo gestion-modo-hardcore' : 'gestion-modo'}>
                              {r.hardcore ? 'Hardcore' : 'Normal'}
                            </span>
                          </td>
                          <td>
                            <button type="button" className="gestion-mini">Ver</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="gestion-paginacion">
                  <button type="button" className="gestion-mini" disabled={paginaActual === 1} onClick={() => setPagina(paginaActual - 1)}>
                    Anterior
                  </button>
                  <span>Página {paginaActual} de {totalPaginas}</span>
                  <button type="button" className="gestion-mini" disabled={paginaActual === totalPaginas} onClick={() => setPagina(paginaActual + 1)}>
                    Siguiente
                  </button>
                </div>
              </>
            )}
          </div>
        </Tarjeta>
      </div>

      {retoAbierto && (
        <div className="gestion-modal-fondo" onClick={() => setRetoAbierto(null)}>
          <div
            className="gestion-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-reto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gestion-modal-encabezado">
              <h2 id="titulo-reto">Reto #{retoAbierto.id}</h2>
              <button type="button" className="gestion-modal-cerrar" aria-label="Cerrar" onClick={() => setRetoAbierto(null)}>×</button>
            </div>

            <dl className="gestion-datos">
              <div>
                <dt>Nivel</dt>
                <dd>{nivelAbierto ? `${nivelAbierto.id}. ${nivelAbierto.materia}` : retoAbierto.nivel_id}</dd>
              </div>
              <div>
                <dt>Lenguaje</dt>
                <dd>{retoAbierto.lenguaje}</dd>
              </div>
              <div>
                <dt>Modo de juego</dt>
                <dd>{retoAbierto.hardcore ? 'Hardcore' : 'Normal'}</dd>
              </div>
              <div>
                <dt>Tipo de error</dt>
                <dd>{textoTipo(retoAbierto.tipo_error)}</dd>
              </div>
              <div>
                <dt>Línea del error</dt>
                <dd>{retoAbierto.linea_error}</dd>
              </div>
            </dl>

            <h3>Código</h3>
            <div className="gestion-visor">
              {retoAbierto.codigo.split(/\r?\n/).map((texto, i) => (
                <div key={i} className={i + 1 === retoAbierto.linea_error ? 'gestion-visor-linea gestion-visor-linea-error' : 'gestion-visor-linea'}>
                  <span className="gestion-visor-num">{i + 1}</span>
                  <code>{texto}</code>
                </div>
              ))}
            </div>

            <h3>Explicación</h3>
            <p className="gestion-modal-texto">{retoAbierto.explicacion}</p>
          </div>
        </div>
      )}
    </div>
  )
}