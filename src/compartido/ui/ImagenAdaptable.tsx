/**
 * Foto de fondo que se adapta al ancho de la pantalla (carrusel del inicio, tarjetas de las líneas).
 * - Pantallas de 768 px o más: la foto principal cubre el espacio.
 * - Celular (menos de 768 px) con foto de celular: esa foto cubre el espacio.
 * - Celular sin foto de celular: la foto principal se ve completa y los bordes que sobran se rellenan
 *   con la misma foto desenfocada, para que no pierda contenido ni se vea deformada.
 * Las fotos son fondos CSS: el navegador solo descarga la que corresponde a la pantalla.
 */

import type { CSSProperties } from 'react'
import styles from './ImagenAdaptable.module.css'

export interface ImagenAdaptableProps {
  readonly src: string
  /** Foto para celular; vacía = se usa la principal completa con relleno desenfocado. */
  readonly srcMovil?: string
  readonly className?: string
}

const url = (valor: string) => `url(${JSON.stringify(valor)})`

export function ImagenAdaptable({ src, srcMovil = '', className }: ImagenAdaptableProps) {
  const variables = {
    '--fly-imagen': url(src),
    ...(srcMovil ? { '--fly-imagen-movil': url(srcMovil) } : {}),
  } as CSSProperties
  return (
    <span
      aria-hidden="true"
      className={`${styles.imagen}${className ? ` ${className}` : ''}`}
      data-movil={srcMovil ? 'propia' : 'completa'}
      style={variables}
    >
      <span className={styles.relleno} />
      <span className={styles.foto} />
    </span>
  )
}
