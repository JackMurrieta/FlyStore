/**
 * Tarjetas promocionales horizontales (envíos, garantía, atención…). Las edita el personal en
 * «Contenido del sitio»; una ruta de la tienda navega dentro del sitio y una https abre otra pestaña.
 */

import { Link } from 'react-router-dom'
import { Texto } from '@compartido/ui/Texto'
import { esEnlaceExterno, type PromocionTs } from '@modulos/contenido-sitio'
import styles from './PromoBanners.module.css'

export interface PromoBannersProps {
  readonly promociones: readonly PromocionTs[]
}

export function PromoBanners({ promociones }: PromoBannersProps) {
  return (
    <section className={styles.section} aria-label="Avisos de la tienda">
      <div className={styles.grid}>
        {promociones.map((banner) => {
          const contenido = (
            <>
              <Texto variante="etiqueta-fuerte" className={styles.titulo}>
                {banner.titulo}
              </Texto>
              {banner.descripcion && (
                <Texto variante="mini" tono="secundario" className={styles.descripcion}>
                  {banner.descripcion}
                </Texto>
              )}
            </>
          )
          if (!banner.enlace) return <div data-fly-card data-fly-reveal key={banner.id} className={styles.banner}>{contenido}</div>
          return esEnlaceExterno(banner.enlace) ? (
            <a data-fly-card data-fly-reveal key={banner.id} href={banner.enlace} target="_blank" rel="noopener noreferrer" className={styles.banner}>
              {contenido}
            </a>
          ) : (
            <Link viewTransition data-fly-card data-fly-reveal key={banner.id} to={banner.enlace} className={styles.banner}>
              {contenido}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
