/**
 * Lista de slides del carrusel o de tarjetas promocionales con sus acciones: cambiar el orden,
 * editar, ocultar o mostrar y eliminar.
 */

import { useState } from 'react'
import { Boton, Dialogo, Icono, Insignia } from '@compartido/ui'
import { VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { ContenidoAdminModel } from '../../aplicacion/ContenidoAdminModel'
import type { BannerTs, UbicacionBannerTs } from '../../dominio/ContenidoAdminTs'
import { LIMITES_BANNER, esEnlaceExterno } from '../../dominio/ReglasContenido'
import { DialogoBanner } from './DialogoBanner'
import estilos from './contenido.module.css'

export interface PanelBannersProps {
  readonly model: ContenidoAdminModel
  readonly ubicacion: UbicacionBannerTs
  readonly banners: readonly BannerTs[]
  readonly guardando: boolean
  readonly error: string | null
}

export function PanelBanners({ model, ubicacion, banners, guardando, error }: PanelBannersProps) {
  const [edicion, setEdicion] = useState<{ readonly banner: BannerTs | null } | null>(null)
  const [porBorrar, setPorBorrar] = useState<BannerTs | null>(null)
  const esSlide = ubicacion === 'CARRUSEL'
  const limites = LIMITES_BANNER[ubicacion]
  const visibles = banners.filter((b) => b.activo).length
  const nombre = esSlide ? 'slide' : 'tarjeta'

  const abrir = (banner: BannerTs | null) => {
    model.limpiarAvisos()
    setEdicion({ banner })
  }

  return (
    <div className={estilos.panel}>
      <div className={admin.cabeceraBloque}>
        <div>
          <h2 className={admin.tituloBloque}>{esSlide ? 'Carrusel principal' : 'Tarjetas promocionales'}</h2>
          <p className={admin.ayudaBloque}>
            {esSlide
              ? 'Las fotos grandes al abrir la tienda. Cambian solas cada 5 segundos, en este orden.'
              : 'Avisos cortos debajo de los productos (envíos, garantía, atención…).'}
            {' '}{visibles} de {banners.length} visibles · máximo {limites.maximo} {limites.nombre}.
          </p>
        </div>
        <Boton variante="secundario" icono={<Icono nombre="plus" tamano={16} />} onClick={() => abrir(null)}
          disabled={banners.length >= limites.maximo}>
          {esSlide ? 'Agregar slide' : 'Agregar tarjeta'}
        </Boton>
      </div>

      {esSlide && banners.length > 0 && visibles === 0 && (
        <p className={admin.errorCampo} role="status">No hay slides visibles: el inicio se mostrará sin carrusel.</p>
      )}

      {banners.length === 0 ? (
        <VacioAdmin icono={esSlide ? 'image' : 'tag'} titulo={esSlide ? 'Sin slides' : 'Sin tarjetas'}
          accion={<Boton variante="secundario" onClick={() => abrir(null)}>Agregar</Boton>}>
          {esSlide ? 'Agrega al menos un slide para que el inicio tenga carrusel.' : 'La sección de tarjetas no aparece mientras no haya ninguna.'}
        </VacioAdmin>
      ) : (
        <ol className={estilos.lista}>
          {banners.map((banner, indice) => (
            <li key={banner.id} className={`${estilos.elemento} ${banner.activo ? '' : estilos.elementoOculto}`}>
              {esSlide ? (
                <span className={estilos.foto}>
                  {banner.imagenUrl ? <img src={banner.imagenUrl} alt="" loading="lazy" /> : <Icono nombre="image" tamano={24} />}
                </span>
              ) : (
                <span className={estilos.icono}><Icono nombre="tag" tamano={18} /></span>
              )}
              <div className={estilos.texto}>
                <strong>{banner.titulo || <em>Sin título</em>}</strong>
                {banner.subtitulo && <p>{banner.subtitulo}</p>}
                <span className={estilos.meta}>
                  <span>#{indice + 1}</span>
                  {banner.activo ? <Insignia tono="exito">Visible</Insignia> : <Insignia tono="neutro">Oculto</Insignia>}
                  {esSlide && (banner.imagenMovilUrl
                    ? <span><Icono nombre="phone" tamano={12} /> Con foto de celular</span>
                    : <span><Icono nombre="phone" tamano={12} /> Celular: foto completa</span>)}
                  {banner.textoBoton && <span>Botón: «{banner.textoBoton}»</span>}
                  {banner.enlace && (
                    <span>{esEnlaceExterno(banner.enlace) ? <Icono nombre="external" tamano={12} /> : '→'} {banner.enlace}</span>
                  )}
                </span>
              </div>
              <div className={estilos.acciones}>
                <button type="button" className={estilos.botonIcono} aria-label={`Subir ${nombre} ${indice + 1}`} title="Subir"
                  disabled={guardando || indice === 0} onClick={() => void model.moverBanner(banner, -1)}>
                  <Icono nombre="arrow-up" tamano={16} />
                </button>
                <button type="button" className={estilos.botonIcono} aria-label={`Bajar ${nombre} ${indice + 1}`} title="Bajar"
                  disabled={guardando || indice === banners.length - 1} onClick={() => void model.moverBanner(banner, 1)}>
                  <Icono nombre="arrow-down" tamano={16} />
                </button>
                <button type="button" className={estilos.botonIcono} aria-label={`Editar ${nombre} ${indice + 1}`} title="Editar"
                  disabled={guardando} onClick={() => abrir(banner)}>
                  <Icono nombre="pencil" tamano={16} />
                </button>
                <button type="button" className={estilos.botonIcono} title={banner.activo ? 'Ocultar' : 'Mostrar'}
                  aria-label={`${banner.activo ? 'Ocultar' : 'Mostrar'} ${nombre} ${indice + 1}`}
                  disabled={guardando} onClick={() => void model.alternarBanner(banner)}>
                  <Icono nombre={banner.activo ? 'eye-off' : 'eye'} tamano={16} />
                </button>
                <button type="button" className={`${estilos.botonIcono} ${estilos.peligro}`} title="Eliminar"
                  aria-label={`Eliminar ${nombre} ${indice + 1}`} disabled={guardando}
                  onClick={() => { model.limpiarAvisos(); setPorBorrar(banner) }}>
                  <Icono nombre="trash" tamano={16} />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      {edicion && (
        <DialogoBanner ubicacion={ubicacion} banner={edicion.banner} guardando={guardando} error={error}
          validar={model.validarBanner.bind(model)} alGuardar={(borrador) => model.guardarBanner(ubicacion, edicion.banner, borrador)}
          alCerrar={() => setEdicion(null)} />
      )}

      <Dialogo abierto={porBorrar !== null} alCerrar={() => setPorBorrar(null)} titulo={`¿Eliminar ${esSlide ? 'el slide' : 'la tarjeta'}?`}
        icono="trash" tonoIcono="peligro">
        <p className={admin.ayuda}>
          «{porBorrar?.titulo || 'Sin título'}» se quita de la tienda. {esSlide ? 'Si solo quieres pausarlo, ocúltalo.' : ''}
        </p>
        <div className={admin.botonesFormulario}>
          <Boton variante="fantasma" onClick={() => setPorBorrar(null)}>Cancelar</Boton>
          <Boton variante="peligroSolido" cargando={guardando}
            onClick={() => { if (porBorrar) void model.eliminarBanner(porBorrar).then(() => setPorBorrar(null)) }}>Eliminar</Boton>
        </div>
      </Dialogo>
    </div>
  )
}
