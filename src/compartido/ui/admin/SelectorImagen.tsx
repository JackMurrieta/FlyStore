/**
 * Foto o logo con vista previa para los formularios del panel. El archivo viaja al backend en la
 * petición multipart; aquí solo se revisa tipo y peso para avisar antes de enviar.
 */

import { useEffect, useId, useMemo, useRef } from 'react'
import { Boton } from '../Boton'
import { Icono } from '../iconos/Icono'
import { TIPOS_IMAGEN } from '@compartido/reglas/imagen'
import admin from './admin.module.css'

export interface SelectorImagenProps {
  readonly etiqueta: string
  readonly ayuda?: string
  /** Imagen guardada (URL) que se muestra mientras no se elija otra. */
  readonly urlActual: string | null
  readonly archivo: File | null
  readonly alElegir: (archivo: File | null) => void
  /** Si existe, muestra «Quitar» para dejar sin imagen (logos). */
  readonly alQuitar?: () => void
  readonly panoramica?: boolean
  readonly error?: string
  readonly deshabilitado?: boolean
}

export function SelectorImagen({
  etiqueta, ayuda, urlActual, archivo, alElegir, alQuitar, panoramica = false, error, deshabilitado = false,
}: SelectorImagenProps) {
  const id = useId()
  const entrada = useRef<HTMLInputElement>(null)
  const vistaPrevia = useMemo(() => (archivo ? URL.createObjectURL(archivo) : null), [archivo])
  useEffect(() => () => { if (vistaPrevia) URL.revokeObjectURL(vistaPrevia) }, [vistaPrevia])
  const mostrada = vistaPrevia ?? urlActual

  return (
    <div className={admin.campo}>
      <span className={admin.etiqueta} id={`${id}-etiqueta`}>{etiqueta}</span>
      <div className={admin.subirImagen} style={panoramica ? { gridTemplateColumns: '1fr' } : undefined}>
        <span className={`${admin.vistaPrevia} ${panoramica ? admin.vistaPreviaAncha : ''}`}>
          {mostrada ? <img src={mostrada} alt={`Vista previa de ${etiqueta.toLowerCase()}`} /> : <Icono nombre="image" tamano={28} />}
        </span>
        <div>
          <input ref={entrada} id={id} type="file" accept={TIPOS_IMAGEN.join(',')} className={admin.archivoOculto}
            aria-labelledby={`${id}-etiqueta`} disabled={deshabilitado}
            onChange={(e) => { alElegir(e.target.files?.[0] ?? null); e.target.value = '' }} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Boton type="button" variante="secundario" icono={<Icono nombre="upload" tamano={16} />}
              onClick={() => entrada.current?.click()} disabled={deshabilitado}>
              {mostrada ? 'Cambiar imagen' : 'Elegir imagen'}
            </Boton>
            {archivo && (
              <Boton type="button" variante="fantasma" onClick={() => alElegir(null)} disabled={deshabilitado}>Deshacer</Boton>
            )}
            {!archivo && urlActual && alQuitar && (
              <Boton type="button" variante="fantasma" icono={<Icono nombre="trash" tamano={16} />} onClick={alQuitar} disabled={deshabilitado}>
                Quitar
              </Boton>
            )}
          </div>
          <p className={admin.ayuda}>{ayuda ?? 'JPG, PNG o WEBP de hasta 5 MB.'}</p>
          {archivo && <p className={admin.ayuda}>Nueva: {archivo.name}</p>}
          {error && <p className={admin.errorCampo} role="alert">{error}</p>}
        </div>
      </div>
    </div>
  )
}
