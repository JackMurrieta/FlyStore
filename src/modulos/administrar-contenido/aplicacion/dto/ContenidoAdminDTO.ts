/** Contratos de /api/admin/contenido (snake_case). */

import type { ProductoReferenciaDTO } from '@compartido/contratos/ProductoReferenciaDTO'

export interface BannerDTO {
  readonly id: number
  readonly ubicacion: string
  readonly titulo: string | null
  readonly subtitulo: string | null
  readonly texto_boton: string | null
  readonly enlace: string | null
  readonly imagen_url: string | null
  readonly imagen_movil_url?: string | null
  readonly orden: number
  readonly activo: boolean
}

/** Parte «banner» (JSON) del multipart; la foto va en la parte «imagen» y la de celular en «imagen_movil». */
export interface GuardarBannerPeticionDTO {
  readonly ubicacion: string | null
  readonly titulo: string | null
  readonly subtitulo: string | null
  readonly texto_boton: string | null
  readonly enlace: string | null
  readonly activo: boolean
  readonly quitar_imagen_movil: boolean
}

export interface LineaInicioDTO {
  readonly id: number
  readonly clave: string
  readonly nombre: string
  readonly titulo: string | null
  readonly descripcion: string | null
  readonly imagen_url: string | null
  readonly imagen_movil_url: string | null
}

/** Parte «linea» (JSON) del multipart; fotos en «imagen» e «imagen_movil». */
export interface GuardarLineaPeticionDTO {
  readonly titulo: string
  readonly descripcion: string
  readonly quitar_imagen: boolean
  readonly quitar_imagen_movil: boolean
}

export interface SeccionInicioAdminDTO {
  readonly id: number
  readonly titulo: string
  readonly subtitulo: string | null
  readonly orden: number
  readonly activo: boolean
  readonly productos: readonly ProductoReferenciaDTO[]
}

export interface GuardarSeccionInicioPeticionDTO {
  readonly titulo: string
  readonly subtitulo: string | null
  readonly activo: boolean
  /** null = no cambiar los productos elegidos */
  readonly productos: readonly number[] | null
}

export interface TextosSitioDTO {
  readonly textos: Readonly<Record<string, string>>
}
