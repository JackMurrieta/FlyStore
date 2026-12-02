/**
 * /admin/marcas · Marcas del catálogo: alta con logo, edición, ocultar/mostrar en la tienda y
 * borrar las que no tienen productos. ADMIN y EMPLEADO.
 */

import { useState } from 'react'
import { contenedor } from '@app/contenedor'
import { Boton, Dialogo, Icono, Insignia } from '@compartido/ui'
import { AvisosAdmin, PaginaAdmin, VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { MarcaAdminTs } from '../../dominio/MarcaAdminTs'
import { useMarcasAdmin } from '../hooks/useMarcasAdmin'
import { DialogoMarca } from './DialogoMarca'

type Edicion = { readonly marca: MarcaAdminTs | null } | null

export default function MarcasAdminVista() {
  const vm = useMarcasAdmin(contenedor.modelosAdmin.marcas)
  const [edicion, setEdicion] = useState<Edicion>(null)
  const [porBorrar, setPorBorrar] = useState<MarcaAdminTs | null>(null)

  const abrir = (marca: MarcaAdminTs | null) => {
    vm.limpiarAvisos()
    setEdicion({ marca })
  }

  return (
    <PaginaAdmin titulo="Marcas"
      descripcion="Las marcas que eliges al dar de alta un producto. Ocultar una marca la quita de la tienda junto con sus productos."
      acciones={<Boton variante="primario" icono={<Icono nombre="plus" tamano={18} />} onClick={() => abrir(null)}>Nueva marca</Boton>}>

      <AvisosAdmin error={edicion ? null : vm.error} mensaje={vm.mensaje} alCerrar={vm.limpiarAvisos} />

      {vm.cargando && vm.marcas.length === 0 ? (
        <p className={admin.ayuda}>Cargando marcas…</p>
      ) : vm.marcas.length === 0 ? (
        <VacioAdmin icono="award" titulo="Aún no hay marcas"
          accion={<Boton variante="secundario" onClick={() => abrir(null)}>Agregar la primera</Boton>}>
          Agrega las marcas que vendes para poder elegirlas en los productos.
        </VacioAdmin>
      ) : (
        <div className={admin.tablaContenedor}>
          <table className={admin.tabla}>
            <caption className={admin.soloLectores}>{vm.marcas.length} marcas, {vm.activas} visibles en la tienda</caption>
            <thead>
              <tr><th>Marca</th><th>Productos</th><th>En la tienda</th><th><span className={admin.soloLectores}>Acciones</span></th></tr>
            </thead>
            <tbody>
              {vm.marcas.map((marca) => (
                <tr key={marca.id} className={marca.activa ? '' : admin.inactiva}>
                  <td>
                    <div className={admin.conMiniatura}>
                      <span className={admin.miniatura} aria-hidden="true">
                        {marca.logoUrl ? <img src={marca.logoUrl} alt="" loading="lazy" /> : <Icono nombre="award" tamano={18} />}
                      </span>
                      <strong>{marca.nombre}</strong>
                    </div>
                  </td>
                  <td className={admin.numero}>{marca.productos}</td>
                  <td>{marca.activa ? <Insignia tono="exito">Visible</Insignia> : <Insignia tono="neutro">Oculta</Insignia>}</td>
                  <td>
                    <div className={admin.celdaAcciones}>
                      <Boton variante="fantasma" icono={<Icono nombre="pencil" tamano={16} />} onClick={() => abrir(marca)}>Editar</Boton>
                      <Boton variante="fantasma" icono={<Icono nombre={marca.activa ? 'eye-off' : 'eye'} tamano={16} />}
                        disabled={vm.guardando} onClick={() => void vm.cambiarEstado(marca, !marca.activa)}>
                        {marca.activa ? 'Ocultar' : 'Mostrar'}
                      </Boton>
                      {marca.productos === 0 && (
                        <Boton variante="fantasma" icono={<Icono nombre="trash" tamano={16} />} aria-label={`Eliminar ${marca.nombre}`}
                          disabled={vm.guardando} onClick={() => { vm.limpiarAvisos(); setPorBorrar(marca) }}>
                          Eliminar
                        </Boton>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {edicion && (
        <DialogoMarca marca={edicion.marca} guardando={vm.guardando} error={vm.error} validar={vm.validar}
          alGuardar={(borrador) => vm.guardar(edicion.marca?.id ?? null, borrador)} alCerrar={() => setEdicion(null)} />
      )}

      <Dialogo abierto={porBorrar !== null} alCerrar={() => setPorBorrar(null)} titulo="¿Eliminar la marca?" icono="trash" tonoIcono="peligro">
        <p className={admin.ayuda}>«{porBorrar?.nombre}» no tiene productos. Se borra junto con su logo y no se puede deshacer.</p>
        <div className={admin.botonesFormulario}>
          <Boton variante="fantasma" onClick={() => setPorBorrar(null)}>Cancelar</Boton>
          <Boton variante="peligroSolido" cargando={vm.guardando}
            onClick={() => { if (porBorrar) void vm.eliminar(porBorrar).then(() => setPorBorrar(null)) }}>
            Eliminar
          </Boton>
        </div>
      </Dialogo>
    </PaginaAdmin>
  )
}
