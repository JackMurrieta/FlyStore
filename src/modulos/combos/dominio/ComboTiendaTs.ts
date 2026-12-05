/**
 * Combos · Combo que el cliente puede comprar: varios productos (variante exacta) a un precio fijo.
 * El precio es igual para todo tipo de cliente y no entra al mayoreo ni recibe códigos.
 */

/** Producto del combo: color y talla ya elegidos por la tienda. */
export interface PiezaComboTiendaTs {
  readonly varianteProductoId: number
  readonly idProducto: number
  readonly producto: string
  readonly marca: string | null
  readonly color: string | null
  /** «Color: Negro · Talla: M». */
  readonly descripcion: string
  readonly imagenUrl: string | null
  readonly cantidad: number
  /** Precio normal por pieza; sirve para mostrar el ahorro. */
  readonly precioBase: number
}

export interface ComboTiendaTs {
  readonly id: number
  readonly nombre: string
  readonly descripcion: string | null
  readonly precio: number
  readonly precioRegular: number
  /** precioRegular − precio; 0 si el combo no es más barato. */
  readonly ahorro: number
  readonly imagenUrl: string | null
  /** Combos completos que alcanzan con el stock; 0 = agotado. */
  readonly disponibles: number
  readonly piezas: readonly PiezaComboTiendaTs[]
  /** Suma de piezas del combo. */
  readonly totalPiezas: number
}

/** Lo que quedó pendiente de agregar mientras la persona iniciaba sesión. */
export interface ComboPendienteTs {
  readonly idCombo: number
  readonly cantidad: number
}
