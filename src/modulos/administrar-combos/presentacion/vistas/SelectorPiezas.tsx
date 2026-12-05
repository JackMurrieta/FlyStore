/**
 * Elegir las piezas de un combo: buscar el producto, elegir su color y talla (con su existencia)
 * y ajustar cuántas lleva. La búsqueda y las variantes las da el módulo (props), no el backend directo.
 */

import { useEffect, useId, useRef, useState } from 'react'
import { Icono, Insignia } from '@compartido/ui'
import admin from '@compartido/ui/admin/admin.module.css'
import selector from '@compartido/ui/admin/SelectorProductos.module.css'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { PiezaComboAdminTs, ProductoConVariantesTs, VarianteOpcionTs } from '../../dominio/ComboAdminTs'
import { MAX_CANTIDAD_PIEZA, describirVariante } from '../../dominio/ReglasCombo'
import { formatearMonto } from '../formato'
import estilos from './combos.module.css'

const MIN_LETRAS = 2
const ESPERA_MS = 300

export interface SelectorPiezasProps {
  readonly piezas: readonly PiezaComboAdminTs[]
  readonly alAgregar: (producto: ProductoConVariantesTs, variante: VarianteOpcionTs) => void
  readonly alCambiarCantidad: (varianteProductoId: number, cantidad: number) => void
  readonly alQuitar: (varianteProductoId: number) => void
  readonly buscar: (texto: string) => Promise<readonly ProductoReferenciaTs[]>
  readonly obtenerProducto: (id: number) => Promise<ProductoConVariantesTs>
  readonly error?: string
}

export function SelectorPiezas({ piezas, alAgregar, alCambiarCantidad, alQuitar, buscar, obtenerProducto, error }: SelectorPiezasProps) {
  const id = useId()
  const [texto, setTexto] = useState('')
  const [resultados, setResultados] = useState<readonly ProductoReferenciaTs[]>([])
  const [buscando, setBuscando] = useState(false)
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null)
  const [producto, setProducto] = useState<ProductoConVariantesTs | null>(null)
  const [cargandoProducto, setCargandoProducto] = useState<number | null>(null)
  const ultimaBusqueda = useRef(0)

  useEffect(() => {
    const consulta = texto.trim()
    const numero = ++ultimaBusqueda.current
    if (consulta.length < MIN_LETRAS) return
    const temporizador = setTimeout(() => {
      setBuscando(true)
      buscar(consulta)
        .then((encontrados) => { if (numero === ultimaBusqueda.current) { setResultados(encontrados); setErrorBusqueda(null) } })
        .catch((e: unknown) => {
          if (numero === ultimaBusqueda.current) setErrorBusqueda(e instanceof Error ? e.message : 'No pudimos buscar productos')
        })
        .finally(() => { if (numero === ultimaBusqueda.current) setBuscando(false) })
    }, ESPERA_MS)
    return () => clearTimeout(temporizador)
  }, [texto, buscar])

  const elegirProducto = async (idProducto: number) => {
    setCargandoProducto(idProducto)
    setErrorBusqueda(null)
    try {
      setProducto(await obtenerProducto(idProducto))
      setTexto('')
    } catch (e) {
      setErrorBusqueda(e instanceof Error ? e.message : 'No pudimos cargar el producto')
    } finally {
      setCargandoProducto(null)
    }
  }

  const enCombo = new Map(piezas.map((p) => [p.varianteProductoId, p.cantidad]))

  return (
    <fieldset className={selector.selector} aria-describedby={`${id}-ayuda`}>
      <legend>Piezas del combo</legend>
      <p id={`${id}-ayuda`} className={admin.ayuda}>
        Busca el producto, elige su color y talla, y ajusta cuántas lleva. Al menos 2 piezas en total.
      </p>

      <div className={selector.buscador}>
        <Icono nombre="search" tamano={18} />
        <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} className={selector.entrada}
          placeholder="Buscar producto por clave o nombre" aria-label="Buscar producto para el combo" autoComplete="off" />
      </div>

      {texto.trim().length >= MIN_LETRAS && (
        <div className={selector.resultados} aria-live="polite" aria-busy={buscando}>
          {buscando && resultados.length === 0 && <p className={admin.ayuda}>Buscando…</p>}
          {!buscando && !errorBusqueda && resultados.length === 0 && <p className={admin.ayuda}>Sin resultados para «{texto.trim()}».</p>}
          {resultados.length > 0 && (
            <ul>
              {resultados.map((encontrado) => (
                <li key={encontrado.id}>
                  <FilaFoto url={encontrado.imagenUrl} titulo={encontrado.nombre} detalle={encontrado.clave} />
                  <button type="button" className={selector.botonTexto} onClick={() => void elegirProducto(encontrado.id)}
                    disabled={cargandoProducto !== null} aria-label={`Elegir color y talla de ${encontrado.nombre}`}>
                    {cargandoProducto === encontrado.id ? 'Cargando…' : <>Elegir <Icono nombre="chevron-right" tamano={16} /></>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {errorBusqueda && <p className={admin.errorCampo}>{errorBusqueda}</p>}

      {producto && (
        <section className={estilos.variantes} aria-label={`Color y talla de ${producto.nombre}`}>
          <div className={estilos.variantesCabecera}>
            <FilaFoto url={producto.imagenUrl} titulo={producto.nombre}
              detalle={`${producto.clave}${producto.marca ? ` · ${producto.marca}` : ''} · ${formatearMonto(producto.precioBase)} c/u`} />
            <button type="button" className={selector.botonIcono} onClick={() => setProducto(null)} aria-label="Cerrar variantes">
              <Icono nombre="x" tamano={16} />
            </button>
          </div>
          {producto.variantes.length === 0 ? (
            <p className={admin.ayuda}>Este producto no tiene variantes.</p>
          ) : (
            <div className={estilos.chipsVariantes}>
              {producto.variantes.map((variante) => {
                const etiqueta = describirVariante(variante.color, variante.talla) || 'Única'
                const cantidad = enCombo.get(variante.id)
                return (
                  <button key={variante.id} type="button" className={estilos.chipVariante} data-elegida={cantidad !== undefined}
                    onClick={() => alAgregar(producto, variante)} aria-label={`Agregar ${producto.nombre} ${etiqueta}`}>
                    <strong>{etiqueta}</strong>
                    <small>{variante.existencia > 0 ? `${variante.existencia} en existencia` : 'Sin existencia'}</small>
                    {cantidad !== undefined && <span className={estilos.enCombo}>×{cantidad}</span>}
                  </button>
                )
              })}
            </div>
          )}
        </section>
      )}

      {piezas.length > 0 ? (
        <ol className={selector.elegidos} aria-label="Piezas elegidas">
          {piezas.map((pieza) => (
            <li key={pieza.varianteProductoId}>
              <FilaFoto url={pieza.imagenUrl} titulo={pieza.producto}
                detalle={[pieza.descripcion, `${pieza.existencia} en existencia`].filter(Boolean).join(' · ')} />
              {!pieza.enVenta && <Insignia tono="advertencia">No publicado</Insignia>}
              <div className={estilos.cantidadPieza} role="group" aria-label={`Cantidad de ${pieza.producto} ${pieza.descripcion}`}>
                <button type="button" className={selector.botonIcono} onClick={() => alCambiarCantidad(pieza.varianteProductoId, pieza.cantidad - 1)}
                  disabled={pieza.cantidad <= 1} aria-label="Una pieza menos"><Icono nombre="minus" tamano={14} /></button>
                <output aria-live="polite">{pieza.cantidad}</output>
                <button type="button" className={selector.botonIcono} onClick={() => alCambiarCantidad(pieza.varianteProductoId, pieza.cantidad + 1)}
                  disabled={pieza.cantidad >= MAX_CANTIDAD_PIEZA} aria-label="Una pieza más"><Icono nombre="plus" tamano={14} /></button>
              </div>
              <button type="button" className={selector.botonIcono} onClick={() => alQuitar(pieza.varianteProductoId)}
                aria-label={`Quitar ${pieza.producto} ${pieza.descripcion}`}><Icono nombre="x" tamano={16} /></button>
            </li>
          ))}
        </ol>
      ) : (
        <p className={selector.ninguno}>Aún no agregas piezas.</p>
      )}
      {error && <p className={admin.errorCampo}>{error}</p>}
    </fieldset>
  )
}

function FilaFoto({ url, titulo, detalle }: { readonly url: string | null; readonly titulo: string; readonly detalle: string }) {
  return (
    <div className={admin.conMiniatura}>
      <span className={admin.miniatura} aria-hidden="true">
        {url ? <img src={url} alt="" loading="lazy" /> : <Icono nombre="image" tamano={18} />}
      </span>
      <div className={admin.celdaPrincipal}>
        <strong>{titulo}</strong>
        {detalle && <small>{detalle}</small>}
      </div>
    </div>
  )
}
