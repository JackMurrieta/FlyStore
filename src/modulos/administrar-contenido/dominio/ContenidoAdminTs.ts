/**
 * Contenido del sitio que el personal cambia sin tocar el código:
 * · Carrusel principal (slides con foto, foto de celular, título, subtítulo y botón)
 * · Tarjetas de las líneas del inicio (Gorras, Perfumes, Tenis, Ropa): imagen, foto de celular y textos
 * · Tarjetas promocionales (título, descripción y enlace)
 * · Filas de productos del inicio («Productos destacados» y las que se agreguen), elegidos a mano
 * · Textos del inicio y datos de contacto del pie de página
 */

import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'

export type UbicacionBannerTs = 'CARRUSEL' | 'PROMOCION'

export interface BannerTs {
  readonly id: number
  readonly ubicacion: UbicacionBannerTs
  readonly titulo: string
  readonly subtitulo: string
  readonly textoBoton: string
  /** Ruta de la tienda (/categoria/caps) o https://…; vacío = sin enlace */
  readonly enlace: string
  readonly imagenUrl: string | null
  /** Foto para celular (menos de 768 px); null = la tienda usa la foto completa con relleno desenfocado */
  readonly imagenMovilUrl: string | null
  readonly orden: number
  readonly activo: boolean
}

export interface BorradorBannerTs {
  readonly titulo: string
  readonly subtitulo: string
  readonly textoBoton: string
  readonly enlace: string
  readonly activo: boolean
  /** Foto nueva (solo carrusel); null = conservar la actual */
  readonly imagen: File | null
  /** Foto de celular nueva (solo carrusel); null = conservar la actual */
  readonly imagenMovil: File | null
  /** true = borrar la foto de celular guardada */
  readonly quitarImagenMovil: boolean
}

/**
 * Tarjeta de una línea en el inicio. La imagen se guarda en la categoría; título, descripción y
 * foto de celular en los textos del sitio. Vacío = la tienda usa lo suyo de siempre.
 */
export interface LineaAdminTs {
  /** Id de la categoría */
  readonly id: number
  /** caps, essence, shoes, clothes */
  readonly clave: string
  readonly nombre: string
  readonly titulo: string
  readonly descripcion: string
  readonly imagenUrl: string | null
  readonly imagenMovilUrl: string | null
}

export interface BorradorLineaTs {
  readonly titulo: string
  readonly descripcion: string
  readonly imagen: File | null
  readonly imagenMovil: File | null
  readonly quitarImagen: boolean
  readonly quitarImagenMovil: boolean
}

export interface SeccionInicioAdminTs {
  readonly id: number
  readonly titulo: string
  readonly subtitulo: string
  readonly orden: number
  readonly activo: boolean
  readonly productos: readonly ProductoReferenciaTs[]
}

export interface BorradorSeccionTs {
  readonly titulo: string
  readonly subtitulo: string
  readonly activo: boolean
  readonly productos: readonly ProductoReferenciaTs[]
}

/** Cambios de una fila; productos null = conservar los elegidos (al mostrar u ocultar la fila). */
export interface CambiosSeccionTs extends Omit<BorradorSeccionTs, 'productos'> {
  readonly productos: readonly ProductoReferenciaTs[] | null
}

export const CLAVES_TEXTO = [
  'inicio.lineas.titulo',
  'inicio.lineas.subtitulo',
  'tienda.descripcion',
  'contacto.correo',
  'contacto.whatsapp',
  'contacto.ciudad',
] as const

export type ClaveTextoTs = (typeof CLAVES_TEXTO)[number]
export type TextosSitioTs = Readonly<Record<ClaveTextoTs, string>>

export const TEXTOS_VACIOS: TextosSitioTs = {
  'inicio.lineas.titulo': '',
  'inicio.lineas.subtitulo': '',
  'tienda.descripcion': '',
  'contacto.correo': '',
  'contacto.whatsapp': '',
  'contacto.ciudad': '',
}

export interface EstadoContenidoAdminTs {
  readonly carrusel: readonly BannerTs[]
  readonly promociones: readonly BannerTs[]
  readonly secciones: readonly SeccionInicioAdminTs[]
  readonly textos: TextosSitioTs
  readonly lineas: readonly LineaAdminTs[]
  readonly cargando: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly mensaje: string | null
}

export const ESTADO_INICIAL_CONTENIDO: EstadoContenidoAdminTs = {
  carrusel: [], promociones: [], secciones: [], textos: TEXTOS_VACIOS, lineas: [],
  cargando: false, guardando: false, error: null, mensaje: null,
}
