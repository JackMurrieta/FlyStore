/**
 * Reglas del contenido del sitio (las mismas que aplica el backend, para avisar antes de enviar).
 */

import { revisarImagen } from '@compartido/reglas/imagen'
import type {
  BannerTs, BorradorBannerTs, BorradorLineaTs, BorradorSeccionTs, ClaveTextoTs, LineaAdminTs, TextosSitioTs, UbicacionBannerTs,
} from './ContenidoAdminTs'

export interface LimitesBanner {
  readonly nombre: string
  readonly maximo: number
  readonly tituloObligatorio: boolean
  readonly maxTitulo: number
  readonly maxSubtitulo: number
}

export const LIMITES_BANNER: Readonly<Record<UbicacionBannerTs, LimitesBanner>> = {
  CARRUSEL: { nombre: 'slides', maximo: 10, tituloObligatorio: false, maxTitulo: 80, maxSubtitulo: 160 },
  PROMOCION: { nombre: 'tarjetas', maximo: 6, tituloObligatorio: true, maxTitulo: 40, maxSubtitulo: 100 },
}
export const MAX_TEXTO_BOTON = 30
export const MAX_SECCIONES = 10
export const MAX_PRODUCTOS_SECCION = 12
export const MAX_TITULO_SECCION = 60
export const MAX_SUBTITULO_SECCION = 160
export const MAX_TITULO_LINEA = 40
export const MAX_DESCRIPCION_LINEA = 100

/** Ancho debajo del cual la tienda usa la foto de celular (igual que ImagenAdaptable). */
export const ANCHO_CELULAR = 768

export interface ErroresBanner {
  readonly titulo?: string
  readonly subtitulo?: string
  readonly textoBoton?: string
  readonly enlace?: string
  readonly imagen?: string
  readonly imagenMovil?: string
}

/** Ruta de la tienda (empieza con «/», no con «//») o dirección https completa. Vacío es válido. */
export function enlaceValido(enlace: string): boolean {
  const valor = enlace.trim()
  if (!valor) return true
  if (/\s/.test(valor) || valor.length > 500) return false
  if (valor.startsWith('/') && !valor.startsWith('//')) return true
  try {
    const url = new URL(valor)
    return url.protocol === 'https:' && Boolean(url.hostname)
  } catch {
    return false
  }
}

export function esEnlaceExterno(enlace: string): boolean {
  return /^https:\/\//i.test(enlace.trim())
}

export function validarBanner(ubicacion: UbicacionBannerTs, borrador: BorradorBannerTs, tieneImagen: boolean): ErroresBanner {
  const limites = LIMITES_BANNER[ubicacion]
  const errores: Record<string, string> = {}
  const titulo = borrador.titulo.trim()
  if (limites.tituloObligatorio && !titulo) errores.titulo = 'Escribe el título'
  else if (titulo.length > limites.maxTitulo) errores.titulo = `Máximo ${limites.maxTitulo} caracteres`
  if (borrador.subtitulo.trim().length > limites.maxSubtitulo) errores.subtitulo = `Máximo ${limites.maxSubtitulo} caracteres`
  if (borrador.textoBoton.trim().length > MAX_TEXTO_BOTON) errores.textoBoton = `Máximo ${MAX_TEXTO_BOTON} caracteres`
  if (!enlaceValido(borrador.enlace)) errores.enlace = 'Usa una ruta de la tienda (/categoria/caps) o una dirección https://'
  else if (borrador.textoBoton.trim() && !borrador.enlace.trim()) errores.enlace = 'Indica a dónde lleva el botón'
  if (ubicacion === 'CARRUSEL') {
    if (borrador.imagen) {
      const problema = revisarImagen(borrador.imagen)
      if (problema) errores.imagen = problema
    } else if (!tieneImagen) errores.imagen = 'Sube la foto del slide'
    if (borrador.imagenMovil) {
      const problema = revisarImagen(borrador.imagenMovil)
      if (problema) errores.imagenMovil = problema
    }
  }
  return errores
}

export interface ErroresLinea {
  readonly titulo?: string
  readonly descripcion?: string
  readonly imagen?: string
  readonly imagenMovil?: string
}

export function validarLinea(borrador: BorradorLineaTs): ErroresLinea {
  const errores: Record<string, string> = {}
  if (borrador.titulo.trim().length > MAX_TITULO_LINEA) errores.titulo = `Máximo ${MAX_TITULO_LINEA} caracteres`
  if (borrador.descripcion.trim().length > MAX_DESCRIPCION_LINEA) errores.descripcion = `Máximo ${MAX_DESCRIPCION_LINEA} caracteres`
  const imagen = borrador.imagen && revisarImagen(borrador.imagen)
  if (imagen) errores.imagen = imagen
  const movil = borrador.imagenMovil && revisarImagen(borrador.imagenMovil)
  if (movil) errores.imagenMovil = movil
  return errores
}

export function aBorradorLinea(linea: LineaAdminTs): BorradorLineaTs {
  return { titulo: linea.titulo, descripcion: linea.descripcion, imagen: null, imagenMovil: null, quitarImagen: false, quitarImagenMovil: false }
}

export interface ErroresSeccion {
  readonly titulo?: string
  readonly subtitulo?: string
  readonly productos?: string
}

export function validarSeccion(borrador: BorradorSeccionTs): ErroresSeccion {
  const errores: Record<string, string> = {}
  const titulo = borrador.titulo.trim()
  if (!titulo) errores.titulo = 'Escribe el título de la fila'
  else if (titulo.length > MAX_TITULO_SECCION) errores.titulo = `Máximo ${MAX_TITULO_SECCION} caracteres`
  if (borrador.subtitulo.trim().length > MAX_SUBTITULO_SECCION) errores.subtitulo = `Máximo ${MAX_SUBTITULO_SECCION} caracteres`
  if (borrador.productos.length > MAX_PRODUCTOS_SECCION) errores.productos = `Elige máximo ${MAX_PRODUCTOS_SECCION} productos`
  return errores
}

export interface ReglaTexto {
  readonly etiqueta: string
  readonly ayuda: string
  readonly maximo: number
  readonly tipo: 'texto' | 'area' | 'correo' | 'whatsapp'
}

export const REGLAS_TEXTO: Readonly<Record<ClaveTextoTs, ReglaTexto>> = {
  'inicio.lineas.titulo': { etiqueta: 'Título de las líneas de producto', ayuda: 'Encabezado de las cuatro líneas en el inicio.', maximo: 80, tipo: 'texto' },
  'inicio.lineas.subtitulo': { etiqueta: 'Subtítulo de las líneas', ayuda: 'Texto debajo del título.', maximo: 160, tipo: 'texto' },
  'tienda.descripcion': { etiqueta: 'Descripción de la tienda', ayuda: 'Aparece en el pie de página, debajo del logo.', maximo: 200, tipo: 'area' },
  'contacto.correo': { etiqueta: 'Correo de contacto', ayuda: 'Se muestra en el pie de página. Vacío = no se muestra.', maximo: 120, tipo: 'correo' },
  'contacto.whatsapp': { etiqueta: 'WhatsApp de la tienda', ayuda: 'Con lada de país, ej. 52 644 123 4567. Vacío = sin botón de WhatsApp.', maximo: 20, tipo: 'whatsapp' },
  'contacto.ciudad': { etiqueta: 'Ciudad', ayuda: 'Ubicación de la tienda.', maximo: 120, tipo: 'texto' },
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type ErroresTextos = Partial<Record<ClaveTextoTs, string>>

export function validarTextos(textos: TextosSitioTs): ErroresTextos {
  const errores: Record<string, string> = {}
  for (const [clave, regla] of Object.entries(REGLAS_TEXTO) as [ClaveTextoTs, ReglaTexto][]) {
    const valor = textos[clave].trim()
    if (!valor) continue
    if (regla.tipo === 'whatsapp') {
      const digitos = valor.replace(/[\s()+-]/g, '')
      if (!/^\d{10,15}$/.test(digitos)) errores[clave] = 'De 10 a 15 dígitos con lada de país'
    } else if (valor.length > regla.maximo) errores[clave] = `Máximo ${regla.maximo} caracteres`
    else if (regla.tipo === 'correo' && !CORREO.test(valor)) errores[clave] = 'Escribe un correo válido'
  }
  return errores
}

/** Solo las claves cuyo texto cambió (lo que se envía al backend). */
export function textosCambiados(antes: TextosSitioTs, despues: TextosSitioTs): Partial<Record<ClaveTextoTs, string>> {
  const cambios: Partial<Record<ClaveTextoTs, string>> = {}
  for (const clave of Object.keys(despues) as ClaveTextoTs[]) {
    if (despues[clave].trim() !== antes[clave].trim()) cambios[clave] = despues[clave].trim()
  }
  return cambios
}

export function sinErrores(errores: object): boolean {
  return Object.values(errores).every((valor) => !valor)
}

/** Ids en el nuevo orden tras mover un elemento una posición; null si no se puede mover. */
export function moverEnOrden(ids: readonly number[], id: number, desplazamiento: -1 | 1): number[] | null {
  const indice = ids.indexOf(id)
  const destino = indice + desplazamiento
  if (indice < 0 || destino < 0 || destino >= ids.length) return null
  const lista = [...ids]
  lista.splice(indice, 1)
  lista.splice(destino, 0, id)
  return lista
}

export function aBorradorBanner(banner: BannerTs | null): BorradorBannerTs {
  return {
    titulo: banner?.titulo ?? '', subtitulo: banner?.subtitulo ?? '', textoBoton: banner?.textoBoton ?? '',
    enlace: banner?.enlace ?? '', activo: banner?.activo ?? true, imagen: null, imagenMovil: null, quitarImagenMovil: false,
  }
}
