/** Contratos de /api/admin/combos (snake_case, como los envía el backend). */

export interface PiezaComboAdminDTO {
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

export interface ComboAdminDTO {
  readonly id: number
  readonly nombre: string
  readonly descripcion: string | null
  readonly precio: number
  readonly precio_regular: number
  readonly imagen_url: string | null
  readonly activo: boolean
  readonly fecha_inicio: string | null
  readonly fecha_fin: string | null
  readonly vigencia: string
  readonly pedidos: number
  readonly en_venta: boolean
  readonly piezas: readonly PiezaComboAdminDTO[]
}

export interface GuardarComboPeticionDTO {
  readonly nombre: string
  readonly descripcion: string | null
  readonly precio: number | null
  readonly fecha_inicio: string | null
  readonly fecha_fin: string | null
  readonly activo: boolean
  readonly quitar_imagen: boolean
  readonly piezas: readonly { readonly variante_producto_id: number; readonly cantidad: number }[]
}

export interface BajaComboDTO {
  readonly eliminado: boolean
  readonly mensaje: string
  readonly combo: ComboAdminDTO | null
}

/** GET /api/productos/{id} (solo los campos que usa el formulario de combos). */
export interface ProductoParaComboDTO {
  readonly idProducto: string
  readonly clave: string
  readonly nombre: string
  readonly marca: string | null
  readonly estado: string | null
  readonly variantes: readonly { readonly idVariante: string; readonly talla: string | null; readonly color: string | null; readonly idColor: string | null; readonly stock: number }[]
  readonly preciosProducto: readonly { readonly tipoPrecio: string; readonly precio: number; readonly minPiezas: number }[]
  readonly imagenes: readonly { readonly url: string; readonly idColor: string | null; readonly orden: number | null }[]
}
