/**
 * Edición de la tarjeta de una línea del inicio: título, descripción, imagen y foto de celular.
 * Quitar una imagen vuelve a la de siempre de la tienda.
 */

import { useState, type FormEvent } from 'react'
import { Aviso, Boton, Campo, Dialogo } from '@compartido/ui'
import { SelectorImagen } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { BorradorLineaTs, LineaAdminTs } from '../../dominio/ContenidoAdminTs'
import {
  ANCHO_CELULAR, MAX_DESCRIPCION_LINEA, MAX_TITULO_LINEA, aBorradorLinea, sinErrores, type ErroresLinea,
} from '../../dominio/ReglasContenido'

export interface DialogoLineaProps {
  readonly linea: LineaAdminTs
  /** Nombre que muestra la tienda si el título queda vacío (p. ej. «Gorras»). */
  readonly nombrePredeterminado: string
  /** Imagen de la tienda si no se sube una propia. */
  readonly imagenPredeterminada: string
  readonly guardando: boolean
  readonly error: string | null
  readonly validar: (borrador: BorradorLineaTs) => ErroresLinea
  readonly alGuardar: (borrador: BorradorLineaTs) => Promise<boolean>
  readonly alCerrar: () => void
}

export function DialogoLinea({
  linea, nombrePredeterminado, imagenPredeterminada, guardando, error, validar, alGuardar, alCerrar,
}: DialogoLineaProps) {
  const [borrador, setBorrador] = useState<BorradorLineaTs>(aBorradorLinea(linea))
  const [errores, setErrores] = useState<ErroresLinea>({})

  const cambiar = (cambios: Partial<BorradorLineaTs>) => {
    const nuevo = { ...borrador, ...cambios }
    setBorrador(nuevo)
    if (!sinErrores(errores)) setErrores(validar(nuevo))
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = validar(borrador)
    setErrores(encontrados)
    if (!sinErrores(encontrados)) return
    if (await alGuardar(borrador)) alCerrar()
  }

  const imagenActual = borrador.quitarImagen ? null : linea.imagenUrl

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={`Tarjeta de ${nombrePredeterminado}`} icono="image" alineacion="izquierda" ancho="ancho">
      <form className={admin.formulario} onSubmit={(e) => void enviar(e)} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        <div className={admin.dosColumnas}>
          <SelectorImagen etiqueta="Imagen de la tarjeta" urlActual={imagenActual ?? imagenPredeterminada} archivo={borrador.imagen}
            alElegir={(imagen) => cambiar({ imagen, quitarImagen: false })}
            alQuitar={imagenActual ? () => cambiar({ quitarImagen: true }) : undefined} error={errores.imagen}
            ayuda={imagenActual ? 'Vertical, 800 × 1000 px. «Quitar» vuelve a la imagen de siempre.'
              : 'Se muestra la imagen de siempre. Sube una vertical de 800 × 1000 px para cambiarla.'} />
          <SelectorImagen etiqueta="Foto para celular (opcional)"
            urlActual={borrador.quitarImagenMovil ? null : linea.imagenMovilUrl} archivo={borrador.imagenMovil}
            alElegir={(imagenMovil) => cambiar({ imagenMovil, quitarImagenMovil: false })}
            alQuitar={() => cambiar({ quitarImagenMovil: true })} error={errores.imagenMovil}
            ayuda={`Cuadrada, 1080 × 1080 px. Se usa en pantallas de menos de ${ANCHO_CELULAR} px; sin ella se muestra la imagen completa con los bordes desenfocados.`} />
        </div>
        <Campo etiqueta="Título (opcional)" value={borrador.titulo} maxLength={MAX_TITULO_LINEA}
          onChange={(e) => cambiar({ titulo: e.target.value })} error={errores.titulo}
          placeholder={nombrePredeterminado} ayuda={`Vacío = «${nombrePredeterminado}».`} />
        <div className={admin.campo}>
          <label htmlFor="descripcion-linea">Descripción (opcional)</label>
          <textarea id="descripcion-linea" className={admin.control} value={borrador.descripcion} maxLength={MAX_DESCRIPCION_LINEA} rows={2}
            placeholder="Snapback, fitted y más" onChange={(e) => cambiar({ descripcion: e.target.value })}
            aria-invalid={Boolean(errores.descripcion)} />
          <span className={admin.contador}>{borrador.descripcion.length}/{MAX_DESCRIPCION_LINEA}</span>
          {errores.descripcion && <p className={admin.errorCampo}>{errores.descripcion}</p>}
        </div>
        <div className={admin.botonesFormulario}>
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={guardando}>Cancelar</Boton>
          <Boton type="submit" variante="primario" cargando={guardando}>Guardar cambios</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
