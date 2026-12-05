import type { TIPO_PRECIO_COMBO, TipoPrecio } from '../../dominio/TipoPrecio'
import type { CodigoDescuentoAplicadoDTO } from './CodigoDescuentoAplicadoDTO'

/** Pieza de un combo dentro del pedido: se muestra como producto aparte, pero se cobra con el combo. */
export interface PiezaEnPedidoDTO {
  readonly varianteProductoId: number
  readonly productoNombre: string
  readonly marca: string | null
  readonly tipoTalla: string
  readonly talla: string
  readonly color: string | null
  readonly imagenUrl: string | null
  /** Piezas de esta variante en un combo; el total es cantidadPorCombo × cantidad de la línea. */
  readonly cantidadPorCombo: number
  readonly existencia: number | null
}

/** Combo de una línea del pedido. disponible = false si se desactivó o venció: no se puede finalizar la compra. */
export interface ComboEnPedidoDTO {
  readonly comboId: number | null
  readonly nombre: string
  readonly disponible: boolean
  readonly piezas: readonly PiezaEnPedidoDTO[]
}

/**
 * Línea del pedido: una variante de producto con su cantidad y precio aplicado, o un combo
 * (tipoPrecio «COMBO», sin variante ni talla, con sus piezas en {@link combo}).
 */
export interface DetallePedidoDTO {
  readonly id: number
  /** null en líneas de combo. */
  readonly varianteProductoId: number | null
  readonly productoNombre: string
  readonly marca: string
  /** Nombre del TipoTalla de la categoría: «Talla», «Presentación»… */
  readonly tipoTalla: string
  readonly talla: string
  readonly color: string | null
  readonly imagenUrl: string | null
  readonly cantidad: number
  readonly existencia: number | null
  readonly tipoPrecio: TipoPrecio | typeof TIPO_PRECIO_COMBO
  readonly precioBase: number
  /** Precio por pieza del esquema aplicado. */
  readonly precioUnitario: number
  /** Descuento por pieza del código (0 si no hay). */
  readonly descuentoUnitario: number
  readonly codigoDescuento: CodigoDescuentoAplicadoDTO | null
  /** (precioUnitario − descuentoUnitario) × cantidad */
  readonly subtotal: number
  /** Solo en líneas de combo. */
  readonly combo?: ComboEnPedidoDTO | null
}
