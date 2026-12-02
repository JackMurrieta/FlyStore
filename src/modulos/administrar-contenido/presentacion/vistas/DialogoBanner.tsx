/**
 * Alta o edición de un slide del carrusel o de una tarjeta promocional.
 */

import { useState, type FormEvent } from 'react'
import { Aviso, Boton, Campo, Dialogo } from '@compartido/ui'
import { SelectorImagen } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { BannerTs, BorradorBannerTs, UbicacionBannerTs } from '../../dominio/ContenidoAdminTs'
import { LIMITES_BANNER, MAX_TEXTO_BOTON, aBorradorBanner, sinErrores, type ErroresBanner } from '../../dominio/ReglasContenido'

export interface DialogoBannerProps {
  readonly ubicacion: UbicacionBannerTs
  readonly banner: BannerTs | null
  readonly guardando: boolean
  readonly error: string | null
  readonly validar: (ubicacion: UbicacionBannerTs, borrador: BorradorBannerTs, actual: BannerTs | null) => ErroresBanner
  readonly alGuardar: (borrador: BorradorBannerTs) => Promise<boolean>
  readonly alCerrar: () => void
}

export function DialogoBanner({ ubicacion, banner, guardando, error, validar, alGuardar, alCerrar }: DialogoBannerProps) {
  const [borrador, setBorrador] = useState<BorradorBannerTs>(aBorradorBanner(banner))
  const [errores, setErrores] = useState<ErroresBanner>({})
  const limites = LIMITES_BANNER[ubicacion]
  const esSlide = ubicacion === 'CARRUSEL'

  const cambiar = (cambios: Partial<BorradorBannerTs>) => {
    const nuevo = { ...borrador, ...cambios }
    setBorrador(nuevo)
    if (!sinErrores(errores)) setErrores(validar(ubicacion, nuevo, banner))
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = validar(ubicacion, borrador, banner)
    setErrores(encontrados)
    if (!sinErrores(encontrados)) return
    if (await alGuardar(borrador)) alCerrar()
  }

  const titulo = `${banner ? 'Editar' : 'Nuevo'} ${esSlide ? 'slide' : 'tarjeta promocional'}`

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={titulo} icono={esSlide ? 'image' : 'tag'} alineacion="izquierda" ancho={esSlide ? 'ancho' : 'normal'}>
      <form className={admin.formulario} onSubmit={(e) => void enviar(e)} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        {esSlide && (
          <SelectorImagen etiqueta="Foto del slide" panoramica urlActual={banner?.imagenUrl ?? null} archivo={borrador.imagen}
            alElegir={(imagen) => cambiar({ imagen })} error={errores.imagen}
            ayuda="Horizontal, de al menos 1600 px de ancho. JPG, PNG o WEBP de hasta 5 MB." />
        )}
        <Campo etiqueta={esSlide ? 'Título (opcional)' : 'Título'} value={borrador.titulo} maxLength={limites.maxTitulo}
          onChange={(e) => cambiar({ titulo: e.target.value })} error={errores.titulo}
          placeholder={esSlide ? 'Descubre nuestra colección' : 'Envío gratis'} />
        <div className={admin.campo}>
          <label htmlFor="subtitulo-banner">{esSlide ? 'Subtítulo (opcional)' : 'Descripción (opcional)'}</label>
          <textarea id="subtitulo-banner" className={admin.control} value={borrador.subtitulo} maxLength={limites.maxSubtitulo} rows={2}
            onChange={(e) => cambiar({ subtitulo: e.target.value })} aria-invalid={Boolean(errores.subtitulo)} />
          <span className={admin.contador}>{borrador.subtitulo.length}/{limites.maxSubtitulo}</span>
          {errores.subtitulo && <p className={admin.errorCampo}>{errores.subtitulo}</p>}
        </div>
        <div className={admin.dosColumnas}>
          {esSlide && (
            <Campo etiqueta="Texto del botón (opcional)" value={borrador.textoBoton} maxLength={MAX_TEXTO_BOTON}
              onChange={(e) => cambiar({ textoBoton: e.target.value })} error={errores.textoBoton} placeholder="Ver productos" />
          )}
          <Campo etiqueta="Enlace (opcional)" value={borrador.enlace} maxLength={500}
            onChange={(e) => cambiar({ enlace: e.target.value })} error={errores.enlace}
            placeholder="/categoria/caps" ayuda="Ruta de la tienda o dirección https://" />
        </div>
        <label className={admin.interruptor}>
          <input type="checkbox" checked={borrador.activo} onChange={(e) => cambiar({ activo: e.target.checked })} />
          Se ve en la tienda
        </label>
        <div className={admin.botonesFormulario}>
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={guardando}>Cancelar</Boton>
          <Boton type="submit" variante="primario" cargando={guardando}>{banner ? 'Guardar cambios' : 'Agregar'}</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
