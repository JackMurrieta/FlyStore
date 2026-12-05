/**
 * Sección Hero de la página de inicio
 * Carrusel automático con navegación manual: flechas (aparecen con el hover), puntos,
 * pausa y deslizamiento con el dedo. Animaciones FLY Motion siempre activas.
 * Los slides (foto, foto de celular, título, subtítulo y botón) los edita el personal en «Contenido del sitio».
 * En celular se usa la foto de celular o, si no hay, la foto completa con relleno desenfocado.
 */

import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Texto } from '@compartido/ui/Texto'
import { Boton } from '@compartido/ui/Boton'
import { FlechasCarrusel } from '@compartido/ui/FlechasCarrusel'
import { ImagenAdaptable } from '@compartido/ui/ImagenAdaptable'
import { esEnlaceExterno, type SlideTs } from '@modulos/contenido-sitio'
import styles from './HeroSection.module.css'

/** Desplazamiento mínimo (px) para tomar un gesto horizontal como «deslizar». */
const UMBRAL_GESTO = 50

export interface HeroSectionProps {
  readonly slides: readonly SlideTs[]
  /** Primera carga: se reserva el espacio sin texto ni fotos. */
  readonly cargando?: boolean
}

export function HeroSection({ slides, cargando = false }: HeroSectionProps) {
  const [indiceElegido, setIndiceActual] = useState(0)
  const [pausado, setPausado] = useState(false)
  const gesto = useRef<{ x: number; y: number } | null>(null)
  const total = slides.length
  // Si el personal quitó slides, el índice vuelve a quedar dentro de la lista.
  const indiceActual = total ? indiceElegido % total : 0
  const slide = slides[indiceActual]

  // Avanzar automáticamente cada 5 segundos (se reinicia al cambiar de imagen a mano)
  useEffect(() => {
    if (pausado || total < 2) return
    const temporizador = setTimeout(() => {
      setIndiceActual((prevIndice) => (prevIndice + 1) % total)
    }, 5000)

    return () => clearTimeout(temporizador)
  }, [indiceActual, pausado, total])

  if (cargando) return <section className={styles.hero} data-cargando="true" aria-busy="true" aria-label="Cargando portada" />
  if (!slide) return null

  const irASlide = (indice: number) => {
    setIndiceActual(indice)
  }

  const siguiente = () => {
    setIndiceActual((prevIndice) => (prevIndice + 1) % total)
  }

  const anterior = () => {
    setIndiceActual((prevIndice) =>
      prevIndice % total === 0 ? total - 1 : (prevIndice % total) - 1
    )
  }

  const boton = slide.textoBoton && slide.enlace ? <Boton variante="primario">{slide.textoBoton}</Boton> : null

  return (
    <section
      data-fly-cinematic
      className={styles.hero}
      data-paused={pausado}
      aria-roledescription="carrusel"
      onPointerDown={(e) => { if (e.pointerType === 'touch') gesto.current = { x: e.clientX, y: e.clientY } }}
      onPointerCancel={() => { gesto.current = null }}
      onPointerUp={(e) => {
        const inicio = gesto.current
        gesto.current = null
        if (!inicio || total < 2) return
        const dx = e.clientX - inicio.x
        if (Math.abs(dx) > UMBRAL_GESTO && Math.abs(dx) > Math.abs(e.clientY - inicio.y) * 1.5) {
          if (dx < 0) siguiente()
          else anterior()
        }
      }}
    >
      {/* Carrusel de imágenes */}
      <div data-fly-parallax className={styles.carruselContainer}>
        {slides.map((s, indice) => (
          <div
            key={s.id}
            className={`${styles.slide} ${
              indice === indiceActual ? styles.slideActivo : ''
            }`}
            role="img"
            aria-label={s.titulo || `Imagen ${indice + 1} de ${total}`}
            aria-hidden={indice !== indiceActual}
          >
            <ImagenAdaptable src={s.imagenUrl} srcMovil={s.imagenMovilUrl} />
          </div>
        ))}
      </div>

      {/* Overlay con gradiente */}
      <div className={styles.overlay} />

      {/* Contenido (título y subtítulo se vuelven a animar en cada imagen) */}
      <div className={styles.contenido}>
        {slide.titulo && (
          <Texto key={`titulo-${indiceActual}`} variante="display" className={styles.titulo}>
            {slide.titulo}
          </Texto>
        )}
        {slide.subtitulo && (
          <Texto key={`subtitulo-${indiceActual}`} variante="cuerpo" tono="secundario" className={styles.subtitulo}>
            {slide.subtitulo}
          </Texto>
        )}
        {boton && (esEnlaceExterno(slide.enlace) ? (
          <a data-fly-magnetic href={slide.enlace} target="_blank" rel="noopener noreferrer" className={styles.cta}>{boton}</a>
        ) : (
          <Link data-fly-magnetic viewTransition to={slide.enlace} className={styles.cta}>{boton}</Link>
        ))}
      </div>

      {total > 1 && (
        <>
          {/* Controles de navegación: entran con el hover */}
          <FlechasCarrusel
            alAnterior={anterior}
            alSiguiente={siguiente}
            etiquetaAnterior="Imagen anterior"
            etiquetaSiguiente="Siguiente imagen"
          />

          {/* Indicadores de navegación y pausa */}
          <div className={styles.indicadores}>
            <button
              type="button"
              className={styles.pausa}
              onClick={() => setPausado((valor) => !valor)}
              aria-label={pausado ? 'Reanudar carrusel' : 'Pausar carrusel'}
            >
              {pausado ? '▶' : 'Ⅱ'}
            </button>
            {slides.map((s, indice) => (
              <button
                key={`${s.id}-${pausado}`}
                onClick={() => irASlide(indice)}
                className={`${styles.dot} ${
                  indice === indiceActual ? styles.activo : ''
                }`}
                aria-label={`Ir a imagen ${indice + 1}`}
                aria-current={indice === indiceActual ? 'true' : undefined}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
