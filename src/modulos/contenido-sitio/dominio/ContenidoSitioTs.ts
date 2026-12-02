/**
 * Contenido del inicio que edita el personal en el panel («Contenido del sitio»), tal como lo ve
 * la tienda: solo lo visible, en su orden.
 */

import type { TextosTiendaTs } from '@compartido/contenido/TextosTiendaTs'
import type { ProductoTarjetaTs } from '@modulos/consultar-catalogo/dominio/CatalogoTs'

export interface SlideTs {
  readonly id: number
  readonly titulo: string
  readonly subtitulo: string
  readonly textoBoton: string
  /** Ruta de la tienda o https://…; vacío = sin botón */
  readonly enlace: string
  readonly imagenUrl: string
}

export interface PromocionTs {
  readonly id: number
  readonly titulo: string
  readonly descripcion: string
  readonly enlace: string
}

export interface FilaProductosTs {
  readonly id: number
  readonly titulo: string
  readonly subtitulo: string
  readonly productos: readonly ProductoTarjetaTs[]
}

export interface ContenidoInicioTs {
  readonly carrusel: readonly SlideTs[]
  readonly promociones: readonly PromocionTs[]
  readonly filas: readonly FilaProductosTs[]
  readonly textos: TextosTiendaTs
}

export type FaseContenidoTs = 'inicial' | 'cargando' | 'listo' | 'error'

export interface EstadoContenidoSitioTs {
  readonly inicio: ContenidoInicioTs | null
  readonly faseInicio: FaseContenidoTs
  readonly textos: TextosTiendaTs | null
  readonly faseTextos: FaseContenidoTs
}

export const ESTADO_INICIAL_CONTENIDO_SITIO: EstadoContenidoSitioTs = {
  inicio: null, faseInicio: 'inicial', textos: null, faseTextos: 'inicial',
}

/** Slides de respaldo si el backend no responde: las fotos de /public/carrusel con el texto original. */
export const CARRUSEL_RESPALDO: readonly SlideTs[] = [1, 2, 3, 4, 5].map((n) => ({
  id: -n,
  titulo: 'Descubre nuestra colección',
  subtitulo: 'Encuentra productos de calidad para tu estilo',
  textoBoton: 'Ver productos',
  enlace: '/categoria/caps',
  imagenUrl: `/carrusel/carrusel${n}.webp`,
}))

/** Un enlace https abre en otra pestaña; una ruta de la tienda navega dentro del sitio. */
export function esEnlaceExterno(enlace: string): boolean {
  return /^https:\/\//i.test(enlace)
}
