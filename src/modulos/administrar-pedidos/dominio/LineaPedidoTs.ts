/**
 * Línea (producto o combo) de un pedido
 */

/** Producto de un combo con la cantidad total que hay que preparar. */
export interface PiezaLineaPedidoTs {
  readonly producto: string
  readonly talla: string | null
  readonly cantidad: number
}

export interface LineaPedidoTs {
  readonly producto: string
  readonly talla: string | null
  readonly cantidad: number
  readonly precioUnitario: number
  readonly subtotal: number
  /** Solo en combos («Combo: nombre»): lo que incluye; cantidad = combos y precio = por combo. */
  readonly piezas?: readonly PiezaLineaPedidoTs[] | null
}
