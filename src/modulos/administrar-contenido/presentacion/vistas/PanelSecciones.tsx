/**
 * Filas de productos del inicio: «Productos destacados» y las que agregue el personal, cada una
 * con sus productos elegidos a mano. Una fila sin productos visibles no aparece en la tienda.
 */

import { useState } from 'react'
import { Boton, Dialogo, Icono, Insignia } from '@compartido/ui'
import { VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import { seVeEnTienda } from '@compartido/tipos/ProductoReferenciaTs'
import type { ContenidoAdminModel } from '../../aplicacion/ContenidoAdminModel'
import type { SeccionInicioAdminTs } from '../../dominio/ContenidoAdminTs'
import { MAX_SECCIONES } from '../../dominio/ReglasContenido'
import { DialogoSeccion } from './DialogoSeccion'
import estilos from './contenido.module.css'

export interface PanelSeccionesProps {
  readonly model: ContenidoAdminModel
  readonly secciones: readonly SeccionInicioAdminTs[]
  readonly guardando: boolean
  readonly error: string | null
}

export function PanelSecciones({ model, secciones, guardando, error }: PanelSeccionesProps) {
  const [edicion, setEdicion] = useState<{ readonly seccion: SeccionInicioAdminTs | null } | null>(null)
  const [porBorrar, setPorBorrar] = useState<SeccionInicioAdminTs | null>(null)

  const abrir = (seccion: SeccionInicioAdminTs | null) => {
    model.limpiarAvisos()
    setEdicion({ seccion })
  }

  return (
    <div className={estilos.panel}>
      <div className={admin.cabeceraBloque}>
        <div>
          <h2 className={admin.tituloBloque}>Filas de productos</h2>
          <p className={admin.ayudaBloque}>
            Aparecen en el inicio después de las líneas de producto, en este orden. Máximo {MAX_SECCIONES} filas de 12 productos.
          </p>
        </div>
        <Boton variante="secundario" icono={<Icono nombre="plus" tamano={16} />} onClick={() => abrir(null)}
          disabled={secciones.length >= MAX_SECCIONES}>
          Nueva fila
        </Boton>
      </div>

      {secciones.length === 0 ? (
        <VacioAdmin icono="grid" titulo="Sin filas de productos" accion={<Boton variante="secundario" onClick={() => abrir(null)}>Crear fila</Boton>}>
          Crea «Productos destacados» u otra fila para mostrar productos elegidos en el inicio.
        </VacioAdmin>
      ) : (
        <ol className={estilos.lista}>
          {secciones.map((seccion, indice) => {
            const ocultos = seccion.productos.filter((p) => !seVeEnTienda(p)).length
            return (
              <li key={seccion.id} className={`${estilos.elemento} ${seccion.activo ? '' : estilos.elementoOculto}`}>
                <span className={estilos.icono}><Icono nombre="grid" tamano={18} /></span>
                <div className={estilos.texto}>
                  <strong>{seccion.titulo}</strong>
                  {seccion.subtitulo && <p>{seccion.subtitulo}</p>}
                  <span className={estilos.meta}>
                    <span>#{indice + 1}</span>
                    {seccion.activo ? <Insignia tono="exito">Visible</Insignia> : <Insignia tono="neutro">Oculta</Insignia>}
                    <span>{seccion.productos.length} {seccion.productos.length === 1 ? 'producto' : 'productos'}</span>
                    {ocultos > 0 && <Insignia tono="advertencia">{ocultos} sin publicar</Insignia>}
                    {seccion.productos.length === 0 && <span>· no aparece en la tienda hasta que elijas productos</span>}
                  </span>
                  {seccion.productos.length > 0 && (
                    <span className={estilos.miniaturas} aria-hidden="true">
                      {seccion.productos.slice(0, 8).map((p) => (
                        <span key={p.id} title={p.nombre}>{p.imagenUrl ? <img src={p.imagenUrl} alt="" loading="lazy" /> : <Icono nombre="image" tamano={14} />}</span>
                      ))}
                    </span>
                  )}
                </div>
                <div className={estilos.acciones}>
                  <button type="button" className={estilos.botonIcono} aria-label={`Subir la fila ${seccion.titulo}`} title="Subir"
                    disabled={guardando || indice === 0} onClick={() => void model.moverSeccion(seccion, -1)}>
                    <Icono nombre="arrow-up" tamano={16} />
                  </button>
                  <button type="button" className={estilos.botonIcono} aria-label={`Bajar la fila ${seccion.titulo}`} title="Bajar"
                    disabled={guardando || indice === secciones.length - 1} onClick={() => void model.moverSeccion(seccion, 1)}>
                    <Icono nombre="arrow-down" tamano={16} />
                  </button>
                  <button type="button" className={estilos.botonIcono} aria-label={`Editar la fila ${seccion.titulo}`} title="Editar"
                    disabled={guardando} onClick={() => abrir(seccion)}>
                    <Icono nombre="pencil" tamano={16} />
                  </button>
                  <button type="button" className={estilos.botonIcono} title={seccion.activo ? 'Ocultar' : 'Mostrar'}
                    aria-label={`${seccion.activo ? 'Ocultar' : 'Mostrar'} la fila ${seccion.titulo}`}
                    disabled={guardando} onClick={() => void model.alternarSeccion(seccion)}>
                    <Icono nombre={seccion.activo ? 'eye-off' : 'eye'} tamano={16} />
                  </button>
                  <button type="button" className={`${estilos.botonIcono} ${estilos.peligro}`} title="Eliminar"
                    aria-label={`Eliminar la fila ${seccion.titulo}`} disabled={guardando}
                    onClick={() => { model.limpiarAvisos(); setPorBorrar(seccion) }}>
                    <Icono nombre="trash" tamano={16} />
                  </button>
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {edicion && (
        <DialogoSeccion seccion={edicion.seccion} guardando={guardando} error={error} validar={model.validarSeccion.bind(model)}
          buscarProductos={model.buscarProductos} alGuardar={(borrador) => model.guardarSeccion(edicion.seccion, borrador)}
          alCerrar={() => setEdicion(null)} />
      )}

      <Dialogo abierto={porBorrar !== null} alCerrar={() => setPorBorrar(null)} titulo="¿Eliminar la fila?" icono="trash" tonoIcono="peligro">
        <p className={admin.ayuda}>«{porBorrar?.titulo}» se quita del inicio. Los productos siguen en el catálogo.</p>
        <div className={admin.botonesFormulario}>
          <Boton variante="fantasma" onClick={() => setPorBorrar(null)}>Cancelar</Boton>
          <Boton variante="peligroSolido" cargando={guardando}
            onClick={() => { if (porBorrar) void model.eliminarSeccion(porBorrar).then(() => setPorBorrar(null)) }}>Eliminar</Boton>
        </div>
      </Dialogo>
    </div>
  )
}
