/**
 * Administrar subcategorías · Subcategorías agrupadas por línea (categoría), como las ve el panel.
 * Con productos no se borran ni cambian de línea: las tallas de sus productos dependen de la línea.
 */
export interface SubcategoriaAdminTs {
  readonly id: number
  readonly nombre: string
  readonly descripcion: string | null
  readonly idCategoria: number
  readonly categoria: string
  /** Productos ligados (de cualquier estado). */
  readonly productos: number
}

/** Línea con sus subcategorías (también las líneas que aún no tienen). */
export interface LineaSubcategoriasTs {
  readonly id: number
  readonly nombre: string
  readonly subcategorias: readonly SubcategoriaAdminTs[]
}

/** Lo que se captura en el formulario de alta o edición. */
export interface BorradorSubcategoriaTs {
  readonly nombre: string
  readonly descripcion: string
  readonly idCategoria: number | null
}

export interface EstadoSubcategoriasAdminTs {
  readonly lineas: readonly LineaSubcategoriasTs[]
  readonly cargando: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly mensaje: string | null
}

export const ESTADO_INICIAL_SUBCATEGORIAS: EstadoSubcategoriasAdminTs = {
  lineas: [], cargando: false, guardando: false, error: null, mensaje: null,
}
