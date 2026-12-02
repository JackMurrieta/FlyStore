/**
 * Elegir productos del catálogo en el panel: busca por clave o nombre y arma la lista elegida
 * (opcionalmente con orden). Lo usan los códigos de descuento y las filas de productos del inicio.
 * La búsqueda la hace el módulo que lo usa (prop `buscar`); este componente no conoce el backend.
 */

import { useEffect, useId, useRef, useState } from 'react'
import { ETIQUETA_ESTADO_PRODUCTO, seVeEnTienda, type ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import { Icono } from '../iconos/Icono'
import { Insignia } from '../Insignia'
import admin from './admin.module.css'
import estilos from './SelectorProductos.module.css'

/** Letras mínimas para buscar y espera tras la última tecla. */
const MIN_LETRAS = 2
const ESPERA_MS = 300

export interface SelectorProductosProps {
  readonly etiqueta: string
  readonly ayuda?: string
  readonly seleccionados: readonly ProductoReferenciaTs[]
  readonly alCambiar: (productos: readonly ProductoReferenciaTs[]) => void
  readonly buscar: (texto: string) => Promise<readonly ProductoReferenciaTs[]>
  readonly maximo: number
  /** Muestra flechas para cambiar el orden (filas del inicio). */
  readonly ordenable?: boolean
  readonly error?: string
  readonly deshabilitado?: boolean
}

export function SelectorProductos({
  etiqueta, ayuda, seleccionados, alCambiar, buscar, maximo, ordenable = false, error, deshabilitado = false,
}: SelectorProductosProps) {
  const id = useId()
  const [texto, setTexto] = useState('')
  const [resultados, setResultados] = useState<readonly ProductoReferenciaTs[]>([])
  const [buscando, setBuscando] = useState(false)
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null)
  const ultimaBusqueda = useRef(0)

  useEffect(() => {
    const consulta = texto.trim()
    // Con menos letras no se busca; la lista anterior se oculta (ver el render) y se descarta lo pendiente.
    const numero = ++ultimaBusqueda.current
    if (consulta.length < MIN_LETRAS) return
    const temporizador = setTimeout(() => {
      setBuscando(true)
      buscar(consulta)
        .then((encontrados) => {
          if (numero !== ultimaBusqueda.current) return
          setResultados(encontrados)
          setErrorBusqueda(null)
        })
        .catch((e: unknown) => {
          if (numero !== ultimaBusqueda.current) return
          setResultados([])
          setErrorBusqueda(e instanceof Error ? e.message : 'No se pudo buscar')
        })
        .finally(() => { if (numero === ultimaBusqueda.current) setBuscando(false) })
    }, ESPERA_MS)
    return () => clearTimeout(temporizador)
  }, [texto, buscar])

  const elegidos = new Set(seleccionados.map((p) => p.id))
  const lleno = seleccionados.length >= maximo

  const agregar = (producto: ProductoReferenciaTs) => {
    if (elegidos.has(producto.id) || lleno) return
    alCambiar([...seleccionados, producto])
  }
  const quitar = (idProducto: number) => alCambiar(seleccionados.filter((p) => p.id !== idProducto))
  const mover = (indice: number, desplazamiento: -1 | 1) => {
    const destino = indice + desplazamiento
    if (destino < 0 || destino >= seleccionados.length) return
    const lista = [...seleccionados]
    const [movido] = lista.splice(indice, 1)
    lista.splice(destino, 0, movido!)
    alCambiar(lista)
  }

  return (
    <fieldset className={estilos.selector} disabled={deshabilitado} aria-describedby={`${id}-ayuda`}>
      <legend className={admin.etiqueta}>{etiqueta}</legend>
      <p id={`${id}-ayuda`} className={admin.ayuda}>
        {ayuda ?? 'Busca por clave o nombre.'} {seleccionados.length} de {maximo} elegidos.
      </p>

      <div className={estilos.buscador}>
        <Icono nombre="search" tamano={18} />
        <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} className={estilos.entrada}
          placeholder="Buscar producto por clave o nombre" aria-label={`Buscar productos para ${etiqueta.toLowerCase()}`}
          aria-controls={`${id}-resultados`} autoComplete="off" />
      </div>

      {texto.trim().length >= MIN_LETRAS && (
        <div id={`${id}-resultados`} className={estilos.resultados} aria-live="polite" aria-busy={buscando}>
          {buscando && resultados.length === 0 && <p className={admin.ayuda}>Buscando…</p>}
          {errorBusqueda && <p className={admin.errorCampo}>{errorBusqueda}</p>}
          {!buscando && !errorBusqueda && resultados.length === 0 && <p className={admin.ayuda}>Sin resultados para «{texto.trim()}».</p>}
          {resultados.length > 0 && (
            <ul>
              {resultados.map((producto) => {
                const yaEsta = elegidos.has(producto.id)
                return (
                  <li key={producto.id}>
                    <FilaProducto producto={producto} />
                    <button type="button" className={estilos.botonTexto} onClick={() => agregar(producto)}
                      disabled={yaEsta || lleno} aria-label={yaEsta ? `${producto.nombre} ya está elegido` : `Agregar ${producto.nombre}`}>
                      {yaEsta ? <><Icono nombre="check" tamano={16} /> Elegido</> : <><Icono nombre="plus" tamano={16} /> Agregar</>}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      {seleccionados.length > 0 ? (
        <ol className={estilos.elegidos} aria-label="Productos elegidos">
          {seleccionados.map((producto, indice) => (
            <li key={producto.id}>
              {ordenable && <span className={estilos.posicion}>{indice + 1}</span>}
              <FilaProducto producto={producto} />
              <div className={estilos.accionesFila}>
                {ordenable && <>
                  <button type="button" className={estilos.botonIcono} onClick={() => mover(indice, -1)} disabled={indice === 0}
                    aria-label={`Subir ${producto.nombre}`}><Icono nombre="arrow-up" tamano={16} /></button>
                  <button type="button" className={estilos.botonIcono} onClick={() => mover(indice, 1)} disabled={indice === seleccionados.length - 1}
                    aria-label={`Bajar ${producto.nombre}`}><Icono nombre="arrow-down" tamano={16} /></button>
                </>}
                <button type="button" className={estilos.botonIcono} onClick={() => quitar(producto.id)} aria-label={`Quitar ${producto.nombre}`}>
                  <Icono nombre="x" tamano={16} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className={estilos.ninguno}>Aún no eliges productos.</p>
      )}
      {error && <p className={admin.errorCampo} role="alert">{error}</p>}
    </fieldset>
  )
}

function FilaProducto({ producto }: { readonly producto: ProductoReferenciaTs }) {
  return (
    <div className={admin.conMiniatura}>
      <span className={admin.miniatura} aria-hidden="true">
        {producto.imagenUrl ? <img src={producto.imagenUrl} alt="" loading="lazy" /> : <Icono nombre="image" tamano={18} />}
      </span>
      <span className={admin.celdaPrincipal}>
        <strong>{producto.nombre}</strong>
        <small>
          {producto.clave}
          {producto.estado && !seVeEnTienda(producto) && <> · <Insignia tono="advertencia">{ETIQUETA_ESTADO_PRODUCTO[producto.estado] ?? producto.estado}</Insignia></>}
        </small>
      </span>
    </div>
  )
}
