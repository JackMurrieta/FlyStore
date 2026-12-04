/** Contratos de /api/admin/subcategorias (snake_case, como los envía el backend). */

export interface SubcategoriaAdminDTO {
  readonly id: number
  readonly nombre: string
  readonly descripcion: string | null
  readonly id_categoria: number
  readonly categoria: string
  readonly productos: number
}

export interface CategoriaSubcategoriasDTO {
  readonly id: number
  readonly nombre: string
  readonly subcategorias: readonly SubcategoriaAdminDTO[]
}

export interface GuardarSubcategoriaPeticionDTO {
  readonly nombre: string
  readonly descripcion: string | null
  readonly id_categoria: number | null
}
