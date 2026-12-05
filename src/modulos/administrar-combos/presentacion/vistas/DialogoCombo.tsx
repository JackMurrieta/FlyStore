/**
 * Alta o edición de un combo: datos, vigencia, imagen y piezas (producto → color/talla → cantidad).
 * Mientras se arma muestra el precio normal de las piezas y cuánto ahorra el cliente.
 */

import { useState, type FormEvent } from 'react'
import { Aviso, Boton, Campo, Dialogo } from '@compartido/ui'
import { SelectorImagen } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { BorradorComboTs, ComboAdminTs, ProductoConVariantesTs } from '../../dominio/ComboAdminTs'
import {
  MAX_CANTIDAD_PIEZA, MAX_DESCRIPCION_COMBO, MAX_NOMBRE_COMBO, agregarPieza, borradorDe, borradorVacio, leerPrecio,
  precioRegular, sinErrores, totalPiezas, type ErroresCombo,
} from '../../dominio/ReglasCombo'
import { formatearMonto } from '../formato'
import { SelectorPiezas } from './SelectorPiezas'
import estilos from './combos.module.css'

export interface DialogoComboProps {
  /** null = combo nuevo */
  readonly combo: ComboAdminTs | null
  readonly guardando: boolean
  readonly error: string | null
  readonly validar: (borrador: BorradorComboTs, idActual: number | null) => ErroresCombo
  readonly alGuardar: (borrador: BorradorComboTs) => Promise<boolean>
  readonly alCerrar: () => void
  readonly buscarProductos: (texto: string) => Promise<readonly ProductoReferenciaTs[]>
  readonly obtenerProducto: (id: number) => Promise<ProductoConVariantesTs>
}

export function DialogoCombo({ combo, guardando, error, validar, alGuardar, alCerrar, buscarProductos, obtenerProducto }: DialogoComboProps) {
  const [borrador, setBorrador] = useState<BorradorComboTs>(() => (combo ? borradorDe(combo) : borradorVacio()))
  const [errores, setErrores] = useState<ErroresCombo>({})

  const cambiar = (cambios: Partial<BorradorComboTs>) => {
    const nuevo = { ...borrador, ...cambios }
    setBorrador(nuevo)
    if (!sinErrores(errores)) setErrores(validar(nuevo, combo?.id ?? null))
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = validar(borrador, combo?.id ?? null)
    setErrores(encontrados)
    if (!sinErrores(encontrados)) return
    if (await alGuardar(borrador)) alCerrar()
  }

  const regular = precioRegular(borrador.piezas)
  const precio = leerPrecio(borrador.precio)
  const ahorro = precio !== null ? regular - precio : null
  const imagenActual = borrador.quitarImagen ? null : combo?.imagenUrl ?? null

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={combo ? 'Editar combo' : 'Nuevo combo'} icono="gift" alineacion="izquierda" ancho="ancho">
      <form className={admin.formulario} onSubmit={(e) => void enviar(e)} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        {combo && combo.pedidos > 0 && (
          <Aviso tono="info">
            Está en {combo.pedidos} {combo.pedidos === 1 ? 'pedido' : 'pedidos'}. Esos pedidos conservan lo que se compró; los cambios aplican a las compras nuevas.
          </Aviso>
        )}

        <Campo etiqueta="Nombre" value={borrador.nombre} maxLength={MAX_NOMBRE_COMBO} autoFocus
          onChange={(e) => cambiar({ nombre: e.target.value })} error={errores.nombre} placeholder="Ej. Kit invierno" />
        <div className={admin.campo}>
          <label htmlFor="descripcion-combo">Descripción (opcional)</label>
          <textarea id="descripcion-combo" className={admin.control} rows={2} value={borrador.descripcion}
            maxLength={MAX_DESCRIPCION_COMBO} onChange={(e) => cambiar({ descripcion: e.target.value })}
            aria-invalid={Boolean(errores.descripcion)} />
          <span className={admin.contador}>{borrador.descripcion.length}/{MAX_DESCRIPCION_COMBO}</span>
          {errores.descripcion && <p className={admin.errorCampo}>{errores.descripcion}</p>}
        </div>

        <SelectorPiezas piezas={borrador.piezas} error={errores.piezas}
          buscar={buscarProductos} obtenerProducto={obtenerProducto}
          alAgregar={(producto, variante) => cambiar({ piezas: agregarPieza(borrador.piezas, producto, variante) })}
          alCambiarCantidad={(id, cantidad) => cambiar({
            piezas: borrador.piezas.map((p) => (p.varianteProductoId === id ? { ...p, cantidad: Math.min(MAX_CANTIDAD_PIEZA, Math.max(1, cantidad)) } : p)),
          })}
          alQuitar={(id) => cambiar({ piezas: borrador.piezas.filter((p) => p.varianteProductoId !== id) })} />

        <div className={admin.dosColumnas}>
          <Campo etiqueta="Precio del combo (MXN)" value={borrador.precio} inputMode="decimal" autoComplete="off"
            onChange={(e) => cambiar({ precio: e.target.value })} error={errores.precio} placeholder="0.00"
            ayuda="Igual para todo tipo de cliente; no aplica mayoreo ni códigos." />
          <div className={estilos.resumenPrecio} aria-live="polite">
            <span>{totalPiezas(borrador.piezas)} piezas</span>
            <span>Precio normal <strong>{formatearMonto(regular)}</strong></span>
            {ahorro !== null && regular > 0 && (ahorro > 0
              ? <span className={estilos.ahorro}>El cliente ahorra {formatearMonto(ahorro)}</span>
              : <span className={estilos.caro}>Cuesta lo mismo o más que las piezas sueltas</span>)}
          </div>
        </div>

        <div className={admin.dosColumnas}>
          <Campo etiqueta="Desde (opcional)" type="date" value={borrador.fechaInicio} onChange={(e) => cambiar({ fechaInicio: e.target.value })} />
          <Campo etiqueta="Hasta (opcional)" type="date" value={borrador.fechaFin} onChange={(e) => cambiar({ fechaFin: e.target.value })}
            error={errores.fechas} ayuda="Sin fechas, el combo no vence." />
        </div>

        <SelectorImagen etiqueta="Imagen (opcional)" urlActual={imagenActual} archivo={borrador.imagen}
          ayuda="Si no subes una, la tienda usa la foto de la primera pieza. JPG, PNG o WEBP de hasta 5 MB."
          alElegir={(imagen) => cambiar({ imagen })}
          alQuitar={combo?.imagenUrl && !borrador.quitarImagen ? () => cambiar({ quitarImagen: true, imagen: null }) : undefined} />

        <label className={admin.interruptor}>
          <input type="checkbox" checked={borrador.activo} onChange={(e) => cambiar({ activo: e.target.checked })} />
          Mostrar en la tienda
        </label>

        <div className={admin.botonesFormulario}>
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={guardando}>Cancelar</Boton>
          <Boton type="submit" variante="primario" cargando={guardando}>{combo ? 'Guardar cambios' : 'Crear combo'}</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
