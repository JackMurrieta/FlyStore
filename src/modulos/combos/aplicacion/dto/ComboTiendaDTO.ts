/** Contratos de /api/contenido/combos (snake_case, como los envía el backend). */

export interface PiezaComboDTO {
  readonly variante_producto_id: number
  readonly id_producto: number
  readonly clave: string
  readonly producto: string
  readonly marca: string | null
  readonly color: string | null
  readonly tipo_talla: string
  readonly talla: string
  readonly imagen_url: string | null
  readonly cantidad: number
  readonly existencia: number
  readonly en_venta: boolean
  readonly precio_base: number
}

export interface ComboTiendaDTO {
  readonly id: number
  readonly nombre: string
  readonly descripcion: string | null
  readonly precio: number
  readonly precio_regular: number
  readonly ahorro: number
  readonly imagen_url: string | null
  readonly disponibles: number
  readonly piezas: readonly PiezaComboDTO[]
}
