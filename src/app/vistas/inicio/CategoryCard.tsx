/**
 * Tarjeta de categoría
 * Componente reutilizable para mostrar líneas de producto. Imagen, foto de celular, título y
 * descripción los configura el personal en «Contenido del sitio».
 */

import { Link } from 'react-router-dom'
import { ImagenAdaptable } from '@compartido/ui/ImagenAdaptable'
import styles from './CategoryCard.module.css'

interface CategoryCardProps {
  readonly nombre: string
  /** Línea corta debajo del nombre; vacía = no se muestra. */
  readonly descripcion?: string
  /** Ruta de la línea (CU-01 · B2: primero las marcas de la línea). */
  readonly ruta: string
  readonly imagen: string
  /** Foto para celular; vacía = la imagen completa con relleno desenfocado. */
  readonly imagenMovil?: string
}

export function CategoryCard({ nombre, descripcion = '', ruta, imagen, imagenMovil = '' }: CategoryCardProps) {
  return (
    <Link viewTransition data-fly-card data-fly-reveal to={ruta} className={styles.card}>
      {/* Imagen de fondo de categoría */}
      <ImagenAdaptable src={imagen} srcMovil={imagenMovil} className={styles.imagenCategoria} />

      {/* Overlay con gradiente */}
      <div className={styles.overlay} />

      {/* Información de la categoría */}
      <div className={styles.info}>
        <h3 className={styles.nombre}>{nombre}</h3>
        {descripcion && <p className={styles.descripcion}>{descripcion}</p>}
      </div>
    </Link>
  )
}
