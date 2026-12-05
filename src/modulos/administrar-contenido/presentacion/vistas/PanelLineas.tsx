/**
 * Tarjetas de las líneas del inicio (Gorras, Perfumes, Tenis, Ropa): imagen, foto de celular,
 * título y descripción. Lo que se deja vacío usa lo de siempre de la tienda.
 */

import { useState } from 'react'
import { Boton, Icono, Insignia } from '@compartido/ui'
import { VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import { CATEGORIAS } from '@compartido/config/marca'
import type { ContenidoAdminModel } from '../../aplicacion/ContenidoAdminModel'
import type { LineaAdminTs } from '../../dominio/ContenidoAdminTs'
import { DialogoLinea } from './DialogoLinea'
import estilos from './contenido.module.css'

export interface PanelLineasProps {
  readonly model: ContenidoAdminModel
  readonly lineas: readonly LineaAdminTs[]
  readonly guardando: boolean
  readonly error: string | null
}

/** Las líneas de la tienda en el orden del menú, con lo que configuró el personal. */
function lineasDeLaTienda(lineas: readonly LineaAdminTs[]) {
  return CATEGORIAS.flatMap((categoria) => {
    const linea = lineas.find((l) => l.clave === categoria.clave)
    return linea ? [{ linea, categoria }] : []
  })
}

export function PanelLineas({ model, lineas, guardando, error }: PanelLineasProps) {
  const [edicion, setEdicion] = useState<LineaAdminTs | null>(null)
  const tarjetas = lineasDeLaTienda(lineas)

  const abrir = (linea: LineaAdminTs) => {
    model.limpiarAvisos()
    setEdicion(linea)
  }

  const enEdicion = edicion && tarjetas.find((t) => t.linea.id === edicion.id)

  return (
    <div className={estilos.panel}>
      <div className={admin.cabeceraBloque}>
        <div>
          <h2 className={admin.tituloBloque}>Líneas de producto</h2>
          <p className={admin.ayudaBloque}>
            Las cuatro tarjetas del inicio que llevan a cada línea. Cambia su imagen, su foto para celular y sus textos;
            lo que dejes vacío usa lo de siempre.
          </p>
        </div>
      </div>

      {tarjetas.length === 0 ? (
        <VacioAdmin icono="grid" titulo="Sin líneas">No se encontraron las categorías de la tienda.</VacioAdmin>
      ) : (
        <ul className={estilos.rejillaLineas}>
          {tarjetas.map(({ linea, categoria }) => (
            <li key={linea.id} className={estilos.tarjetaLinea}>
              <span className={estilos.fotoLinea}>
                <img src={linea.imagenUrl ?? categoria.imagen} alt="" loading="lazy" />
                <span className={estilos.textoFotoLinea}>
                  <strong>{linea.titulo || categoria.titulo}</strong>
                  {linea.descripcion && <span>{linea.descripcion}</span>}
                </span>
              </span>
              <div className={estilos.datosLinea}>
                <span className={estilos.meta}>
                  <span>Línea {categoria.nombre}</span>
                  {linea.imagenUrl ? <Insignia tono="exito">Imagen propia</Insignia> : <Insignia tono="neutro">Imagen de siempre</Insignia>}
                  <span><Icono nombre="phone" tamano={12} /> {linea.imagenMovilUrl ? 'Con foto de celular' : 'Celular: imagen completa'}</span>
                </span>
                <Boton variante="secundario" icono={<Icono nombre="pencil" tamano={16} />} disabled={guardando}
                  onClick={() => abrir(linea)} aria-label={`Editar la tarjeta de ${categoria.titulo}`}>
                  Editar
                </Boton>
              </div>
            </li>
          ))}
        </ul>
      )}

      {enEdicion && (
        <DialogoLinea linea={enEdicion.linea} nombrePredeterminado={enEdicion.categoria.titulo}
          imagenPredeterminada={enEdicion.categoria.imagen} guardando={guardando} error={error}
          validar={model.validarLinea.bind(model)} alGuardar={(borrador) => model.guardarLinea(enEdicion.linea, borrador)}
          alCerrar={() => setEdicion(null)} />
      )}
    </div>
  )
}
