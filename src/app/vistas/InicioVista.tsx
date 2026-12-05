/**
 * Vista de inicio / Landing page
 * Página principal que ve el usuario al entrar al sitio. El carrusel, los textos, las filas de
 * productos y las tarjetas promocionales los edita el personal en «Contenido del sitio».
 */

import { contenedor } from '@app/contenedor'
import { Header } from '@compartido/layout/Header'
import { Footer } from '@compartido/layout/Footer'
import { useContenidoInicio } from '@modulos/contenido-sitio'
import { HeroSection } from './inicio/HeroSection'
import { CategoryGrid } from './inicio/CategoryGrid'
import { ProductGrid, ProductGridCargando } from './inicio/ProductGrid'
import { PromoBanners } from './inicio/PromoBanners'
import { FilaCombos } from '@modulos/combos/presentacion/componentes/FilaCombos'
import styles from './InicioVista.module.css'

export default function InicioVista() {
  const { cargando, carrusel, promociones, filas, textos, lineas } = useContenidoInicio(contenedor.contenidoSitio)

  return (
    <div className={styles.pagina}>
      <Header />

      <main className={styles.main}>
        {/* Sección Hero */}
        {(cargando || carrusel.length > 0) && (
          <div data-fly-section className={styles.seccion}>
            <HeroSection slides={carrusel} cargando={cargando} />
          </div>
        )}

        {/* Grid de líneas de producto (categorías) */}
        <div data-fly-section className={styles.seccion}>
          <CategoryGrid titulo={textos?.lineasTitulo ?? null} subtitulo={textos?.lineasSubtitulo ?? null} lineas={lineas} />
        </div>

        {/* Filas de productos elegidos («Productos destacados» y las demás) */}
        {cargando ? (
          <div data-fly-section className={styles.seccion}>
            <ProductGridCargando />
          </div>
        ) : filas.map((fila) => (
          <div key={fila.id} data-fly-section className={styles.seccion}>
            <ProductGrid fila={fila} />
          </div>
        ))}

        {/* Combos a la venta (no aparece si no hay) */}
        {!cargando && <FilaCombos modelo={contenedor.modelosCombos.lista} claseSeccion={styles.seccion} />}

        {/* Banners promocionales */}
        {promociones.length > 0 && (
          <div data-fly-section className={styles.seccion}>
            <PromoBanners promociones={promociones} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
