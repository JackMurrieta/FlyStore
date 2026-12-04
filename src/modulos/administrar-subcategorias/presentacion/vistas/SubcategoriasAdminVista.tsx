/**
 * /admin/subcategorias · Subcategorías de cada línea: alta, edición y baja de las que no tienen productos.
 * ADMIN y EMPLEADO.
 */

import { useState } from 'react'
import { contenedor } from '@app/contenedor'
import { Boton, Dialogo, Icono } from '@compartido/ui'
import { AvisosAdmin, PaginaAdmin, VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { SubcategoriaAdminTs } from '../../dominio/SubcategoriaAdminTs'
import { useSubcategoriasAdmin } from '../hooks/useSubcategoriasAdmin'
import { DialogoSubcategoria } from './DialogoSubcategoria'
import estilos from './SubcategoriasAdminVista.module.css'

type Edicion = { readonly subcategoria: SubcategoriaAdminTs | null; readonly idCategoria: number | null } | null

export default function SubcategoriasAdminVista() {
  const vm = useSubcategoriasAdmin(contenedor.modelosAdmin.subcategorias)
  const [edicion, setEdicion] = useState<Edicion>(null)
  const [porBorrar, setPorBorrar] = useState<SubcategoriaAdminTs | null>(null)

  const abrir = (subcategoria: SubcategoriaAdminTs | null, idCategoria: number | null = null) => {
    vm.limpiarAvisos()
    setEdicion({ subcategoria, idCategoria })
  }

  return (
    <PaginaAdmin titulo="Subcategorías"
      descripcion="Agrupan los productos dentro de cada línea y aparecen como filtro en el catálogo. Las que tienen productos no se borran ni cambian de línea."
      acciones={<Boton variante="primario" icono={<Icono nombre="plus" tamano={18} />} disabled={vm.lineas.length === 0}
        onClick={() => abrir(null)}>Nueva subcategoría</Boton>}>

      <AvisosAdmin error={edicion ? null : vm.error} mensaje={vm.mensaje} alCerrar={vm.limpiarAvisos} />

      {vm.cargando && vm.lineas.length === 0 ? (
        <p className={admin.ayuda}>Cargando subcategorías…</p>
      ) : vm.lineas.length === 0 ? (
        <VacioAdmin icono="layers" titulo="Sin líneas">No hay líneas en la tienda para agregar subcategorías.</VacioAdmin>
      ) : (
        vm.lineas.map((linea) => (
          <section key={linea.id} className={estilos.linea} aria-labelledby={`linea-${linea.id}`}>
            <div className={admin.cabeceraBloque}>
              <div>
                <h2 id={`linea-${linea.id}`} className={admin.tituloBloque}>{linea.nombre}</h2>
                <p className={admin.ayudaBloque}>
                  {linea.subcategorias.length === 1 ? '1 subcategoría' : `${linea.subcategorias.length} subcategorías`}
                </p>
              </div>
              <Boton variante="secundario" icono={<Icono nombre="plus" tamano={16} />} onClick={() => abrir(null, linea.id)}
                aria-label={`Agregar subcategoría a ${linea.nombre}`}>
                Agregar
              </Boton>
            </div>

            {linea.subcategorias.length === 0 ? (
              <p className={admin.ayuda}>Aún no tiene subcategorías.</p>
            ) : (
              <div className={admin.tablaContenedor}>
                <table className={admin.tabla}>
                  <caption className={admin.soloLectores}>Subcategorías de {linea.nombre}</caption>
                  <thead>
                    <tr><th>Subcategoría</th><th>Productos</th><th><span className={admin.soloLectores}>Acciones</span></th></tr>
                  </thead>
                  <tbody>
                    {linea.subcategorias.map((subcategoria) => (
                      <tr key={subcategoria.id}>
                        <td>
                          <div className={admin.celdaPrincipal}>
                            <strong>{subcategoria.nombre}</strong>
                            {subcategoria.descripcion && <small>{subcategoria.descripcion}</small>}
                          </div>
                        </td>
                        <td className={admin.numero}>{subcategoria.productos}</td>
                        <td>
                          <div className={admin.celdaAcciones}>
                            <Boton variante="fantasma" icono={<Icono nombre="pencil" tamano={16} />}
                              aria-label={`Editar ${subcategoria.nombre}`} onClick={() => abrir(subcategoria)}>
                              Editar
                            </Boton>
                            {subcategoria.productos === 0 && (
                              <Boton variante="fantasma" icono={<Icono nombre="trash" tamano={16} />}
                                aria-label={`Eliminar ${subcategoria.nombre}`} disabled={vm.guardando}
                                onClick={() => { vm.limpiarAvisos(); setPorBorrar(subcategoria) }}>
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
          </section>
        ))
      )}

      {edicion && (
        <DialogoSubcategoria subcategoria={edicion.subcategoria} idCategoriaInicial={edicion.idCategoria} lineas={vm.lineas}
          guardando={vm.guardando} error={vm.error} validar={vm.validar}
          alGuardar={(borrador) => vm.guardar(edicion.subcategoria, borrador)} alCerrar={() => setEdicion(null)} />
      )}

      <Dialogo abierto={porBorrar !== null} alCerrar={() => setPorBorrar(null)} titulo="¿Eliminar la subcategoría?" icono="trash" tonoIcono="peligro">
        <p className={admin.ayuda}>«{porBorrar?.nombre}» de {porBorrar?.categoria} no tiene productos. Se borra y no se puede deshacer.</p>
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
