/**
 * Grid de líneas de producto (categorías)
 * Muestra las categorías principales del catálogo
 */

import { Texto } from '@compartido/ui/Texto'
import { CATEGORIAS } from '@compartido/config/marca'
import { CategoryCard } from './CategoryCard'
import styles from './CategoryGrid.module.css'

// Líneas de FlyStore en el orden del inicio. Al elegir una se ven primero sus marcas (CU-01 · B2).
const ORDEN = ['caps', 'essence', 'shoes', 'clothes'] as const
const categorias = ORDEN.map((clave) => CATEGORIAS.find((c) => c.clave === clave)!)

export interface CategoryGridProps {
  /** Los edita el personal en «Contenido del sitio»; vacío = no se muestra, null = aún no llegan. */
  readonly titulo: string | null
  readonly subtitulo: string | null
}

export function CategoryGrid({ titulo, subtitulo }: CategoryGridProps) {
  const cargando = titulo === null && subtitulo === null
  return (
    <section className={styles.section}>
      {/* Título de sección */}
      {(cargando || titulo || subtitulo) && (
        <div data-fly-editorial className={styles.header} style={cargando ? { visibility: 'hidden' } : undefined}>
          {(cargando || titulo) && <Texto variante="h2">{titulo || 'Nuestras líneas de producto'}</Texto>}
          {(cargando || subtitulo) && (
            <Texto variante="cuerpo" tono="secundario">
              {subtitulo || 'Explora nuestras categorías'}
            </Texto>
          )}
        </div>
      )}

      {/* Grid de categorías */}
      <div className={styles.grid}>
        {categorias.map((categoria) => (
          <CategoryCard
            key={categoria.clave}
            nombre={categoria.titulo}
            ruta={categoria.ruta}
            imagen={categoria.imagen}
          />
        ))}
      </div>
    </section>
  )
}
