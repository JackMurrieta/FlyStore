/** Contratos de /api/admin/marcas (snake_case, como los envía el backend). */

export interface MarcaAdminDTO {
  readonly id: number
  readonly nombre: string
  readonly logo_url: string | null
  readonly activo: boolean
  readonly productos: number
}

/** Parte «marca» (JSON) del multipart; el logo va en la parte «logo». */
export interface GuardarMarcaPeticionDTO {
  readonly nombre: string
  readonly activo: boolean
  readonly quitar_logo: boolean
}
