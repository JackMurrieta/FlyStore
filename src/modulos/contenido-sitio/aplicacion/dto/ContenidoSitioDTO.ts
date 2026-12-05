/** Respuestas públicas de /api/contenido (BannerDTO usa snake_case; las tarjetas, las del catálogo). */

import type { ProductoTarjetaDTO } from '@modulos/consultar-catalogo/aplicacion/dto/CatalogoRespuestaDTO'

export interface BannerPublicoDTO {
  readonly id: number
  readonly ubicacion: string
  readonly titulo: string | null
  readonly subtitulo: string | null
  readonly texto_boton: string | null
  readonly enlace: string | null
  readonly imagen_url: string | null
  /** Ausente en respuestas de un backend anterior. */
  readonly imagen_movil_url?: string | null
  readonly orden: number
  readonly activo: boolean
}

export interface SeccionProductosDTO {
  readonly id: number
  readonly titulo: string
  readonly subtitulo: string | null
  readonly productos: readonly ProductoTarjetaDTO[]
}

/** Tarjeta de una línea (LineaInicioDTO del backend). */
export interface LineaInicioDTO {
  readonly id: number
  readonly clave: string
  readonly nombre: string
  readonly titulo: string | null
  readonly descripcion: string | null
  readonly imagen_url: string | null
  readonly imagen_movil_url: string | null
}

export interface ContenidoInicioDTO {
  readonly carrusel: readonly BannerPublicoDTO[]
  readonly promociones: readonly BannerPublicoDTO[]
  readonly secciones: readonly SeccionProductosDTO[]
  readonly textos: Readonly<Record<string, string>>
  /** Ausente en respuestas de un backend anterior. */
  readonly lineas?: readonly LineaInicioDTO[]
}

export interface TextosSitioDTO {
  readonly textos: Readonly<Record<string, string>>
}
