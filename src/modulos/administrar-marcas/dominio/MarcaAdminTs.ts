/**
 * Administrar marcas · Marca como la ve el panel. Desactivarla oculta la marca y todos sus
 * productos de la tienda sin cambiar el estado de cada producto.
 */
export interface MarcaAdminTs {
  readonly id: number
  readonly nombre: string
  readonly logoUrl: string | null
  readonly activa: boolean
  /** Productos ligados (de cualquier estado). Con productos no se puede borrar. */
  readonly productos: number
}

/** Lo que se captura en el formulario de alta o edición. */
export interface BorradorMarcaTs {
  readonly nombre: string
  readonly activa: boolean
  /** Logo nuevo; null = conservar el actual. */
  readonly logo: File | null
  /** Quitar el logo actual (si no se eligió otro). */
  readonly quitarLogo: boolean
}

export interface EstadoMarcasAdminTs {
  readonly marcas: readonly MarcaAdminTs[]
  readonly cargando: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly mensaje: string | null
}

export const ESTADO_INICIAL_MARCAS: EstadoMarcasAdminTs = {
  marcas: [], cargando: false, guardando: false, error: null, mensaje: null,
}
