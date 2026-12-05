/**
 * Administrar combos · Combo armado por el personal: varias variantes exactas (producto, color y
 * talla) a un precio fijo. Si ya está en pedidos registrados no se borra: se desactiva.
 */

export type VigenciaCombo = 'VIGENTE' | 'PROGRAMADO' | 'VENCIDO'

export const ETIQUETA_VIGENCIA: Readonly<Record<VigenciaCombo, string>> = {
  VIGENTE: 'Vigente',
  PROGRAMADO: 'Programado',
  VENCIDO: 'Vencido',
}

/** Pieza del combo (o del borrador): una variante exacta y cuántas lleva. */
export interface PiezaComboAdminTs {
  readonly varianteProductoId: number
  readonly idProducto: number
  readonly clave: string
  readonly producto: string
  readonly marca: string | null
  /** «Negro · M». */
  readonly descripcion: string
  readonly imagenUrl: string | null
  readonly cantidad: number
  readonly existencia: number
  /** false: el producto no está publicado o su marca está desactivada; el combo no se ve en la tienda. */
  readonly enVenta: boolean
  readonly precioBase: number
}

export interface ComboAdminTs {
  readonly id: number
  readonly nombre: string
  readonly descripcion: string | null
  readonly precio: number
  readonly precioRegular: number
  readonly imagenUrl: string | null
  readonly activo: boolean
  readonly fechaInicio: string | null
  readonly fechaFin: string | null
  readonly vigencia: VigenciaCombo
  /** Pedidos registrados que lo incluyen. */
  readonly pedidos: number
  /** Lo ve el cliente: activo, vigente y con todas sus piezas a la venta. */
  readonly enVenta: boolean
  readonly piezas: readonly PiezaComboAdminTs[]
}

/** Lo que se captura en el formulario. Precio y fechas como texto, tal como se escriben. */
export interface BorradorComboTs {
  readonly nombre: string
  readonly descripcion: string
  readonly precio: string
  readonly fechaInicio: string
  readonly fechaFin: string
  readonly activo: boolean
  readonly piezas: readonly PiezaComboAdminTs[]
  readonly imagen: File | null
  readonly quitarImagen: boolean
}

/** Producto buscado en el formulario con sus variantes para elegir la pieza. */
export interface ProductoConVariantesTs {
  readonly id: number
  readonly clave: string
  readonly nombre: string
  readonly marca: string | null
  readonly estado: string | null
  readonly imagenUrl: string | null
  readonly precioBase: number
  readonly variantes: readonly VarianteOpcionTs[]
}

export interface VarianteOpcionTs {
  readonly id: number
  readonly color: string | null
  readonly talla: string | null
  readonly existencia: number
  /** Primera foto de ese color, si hay. */
  readonly imagenUrl: string | null
}

export interface BajaComboTs {
  readonly eliminado: boolean
  readonly mensaje: string
  readonly combo: ComboAdminTs | null
}

export interface EstadoCombosAdminTs {
  readonly combos: readonly ComboAdminTs[]
  readonly cargando: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly mensaje: string | null
}

export const ESTADO_INICIAL_COMBOS: EstadoCombosAdminTs = { combos: [], cargando: false, guardando: false, error: null, mensaje: null }
