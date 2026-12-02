/** Producto elegido en el panel tal como lo devuelve el backend (ProductoReferenciaDTO, snake_case). */
export interface ProductoReferenciaDTO {
  readonly id: number
  readonly clave: string | null
  readonly nombre: string | null
  readonly estado: string | null
  readonly imagen_url: string | null
}
