/**
 * Fotos y logos que el personal sube desde el panel. El backend revisa el contenido real del
 * archivo; aquí solo se avisa antes de enviar.
 */

export const TIPOS_IMAGEN = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MAX_BYTES_IMAGEN = 5 * 1024 * 1024

/** Mensaje si el archivo no se puede subir; null si está bien. */
export function revisarImagen(archivo: File): string | null {
  if (!(TIPOS_IMAGEN as readonly string[]).includes(archivo.type)) return 'Elige una imagen JPG, PNG o WEBP.'
  if (archivo.size > MAX_BYTES_IMAGEN) return 'La imagen debe pesar máximo 5 MB.'
  return null
}
