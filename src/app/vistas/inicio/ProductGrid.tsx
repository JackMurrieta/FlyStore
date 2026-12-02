/**
 * Fila de productos del inicio («Productos destacados» y las que agregue el personal en
 * «Contenido del sitio»). Usa la misma tarjeta que el catálogo: foto, colores y precio del
 * tipo de cliente.
 */

import { Texto } from '@compartido/ui/Texto'
import type { FilaProductosTs } from '@modulos/contenido-sitio'
import { TarjetaCargando, TarjetaProducto } from '@modulos/consultar-catalogo/presentacion/componentes/TarjetaProducto'
import styles from './ProductGrid.module.css'

export interface ProductGridProps {
  readonly fila: FilaProductosTs
}

export function ProductGrid({ fila }: ProductGridProps) {
  const idTitulo = `fila-productos-${fila.id}`
  return (
    <section className={styles.section} aria-labelledby={idTitulo}>
      {/* Título de sección */}
      <div data-fly-editorial className={styles.header}>
        <Texto variante="h2" como="h2" id={idTitulo}>{fila.titulo}</Texto>
        {fila.subtitulo && (
          <Texto variante="cuerpo" tono="secundario">
            {fila.subtitulo}
          </Texto>
        )}
      </div>

      {/* Grid de productos */}
      <div className={styles.grid}>
        {fila.productos.map((producto, indice) => (
          <TarjetaProducto key={producto.id} producto={producto} indice={indice} />
        ))}
      </div>
    </section>
  )
}

/** Lugar de la primera fila mientras llega el contenido del inicio. */
export function ProductGridCargando() {
  return (
    <section className={styles.section} aria-busy="true" aria-label="Cargando productos">
      <div className={styles.header} style={{ visibility: 'hidden' }}>
        <Texto variante="h2">Productos destacados</Texto>
      </div>
      <div className={styles.grid}>
        {[0, 1, 2, 3].map((indice) => <TarjetaCargando key={indice} indice={indice} />)}
      </div>
    </section>
  )
}
