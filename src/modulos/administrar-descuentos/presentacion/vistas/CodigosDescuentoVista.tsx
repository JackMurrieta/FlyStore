/**
 * /admin/codigos-descuento · Códigos que el cliente canjea en el carrito: monto fijo por pieza
 * en los productos elegidos, con vigencia y límite de usos. ADMIN y EMPLEADO.
 */

import { useState } from 'react'
import { contenedor } from '@app/contenedor'
import { Boton, Campo, Chip, Icono, Insignia } from '@compartido/ui'
import { AvisosAdmin, PaginaAdmin, VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import { ETIQUETA_VIGENCIA, type CodigoDescuentoTs, type FiltroVigenciaTs } from '../../dominio/CodigoDescuentoTs'
import { textoUsos } from '../../dominio/ReglasCodigo'
import { useCodigosDescuento } from '../hooks/useCodigosDescuento'
import { TONO_VIGENCIA, formatearDia, formatearMonto } from '../formato'
import { DialogoCodigo } from './DialogoCodigo'

const FILTROS: readonly FiltroVigenciaTs[] = ['TODOS', 'VIGENTE', 'PROGRAMADO', 'AGOTADO', 'VENCIDO', 'INACTIVO']

type Edicion = { readonly codigo: CodigoDescuentoTs | null } | null

export default function CodigosDescuentoVista() {
  const vm = useCodigosDescuento(contenedor.modelosAdmin.codigos)
  const [edicion, setEdicion] = useState<Edicion>(null)

  const abrir = (codigo: CodigoDescuentoTs | null) => {
    vm.limpiarAvisos()
    setEdicion({ codigo })
  }

  return (
    <PaginaAdmin titulo="Códigos de descuento"
      descripcion="El cliente escribe el código en su carrito y se le resta el monto a cada pieza de los productos elegidos."
      acciones={<Boton variante="primario" icono={<Icono nombre="plus" tamano={18} />} onClick={() => abrir(null)}>Nuevo código</Boton>}>

      <section className={admin.filtros} aria-label="Buscar y filtrar códigos">
        <form onSubmit={(e) => e.preventDefault()}>
          <Campo type="search" value={vm.texto} onChange={(e) => vm.setTexto(e.target.value)}
            placeholder="Buscar por código o producto" aria-label="Buscar códigos" />
        </form>
        <div className={admin.grupoChips} role="group" aria-label="Filtrar por vigencia">
          {FILTROS.map((filtro) => (
            <Chip key={filtro} activo={vm.vigencia === filtro} onClick={() => vm.setVigencia(filtro)}>
              {filtro === 'TODOS' ? 'Todos' : ETIQUETA_VIGENCIA[filtro]}
            </Chip>
          ))}
        </div>
      </section>

      <AvisosAdmin error={edicion ? null : vm.error} mensaje={vm.mensaje} alCerrar={vm.limpiarAvisos} />

      {vm.cargando && vm.codigos.length === 0 ? (
        <p className={admin.ayuda}>Cargando códigos…</p>
      ) : vm.codigos.length === 0 ? (
        <VacioAdmin icono="percent" titulo="Aún no hay códigos"
          accion={<Boton variante="secundario" onClick={() => abrir(null)}>Crear el primero</Boton>}>
          Crea un código para una promoción y compártelo con tus clientes.
        </VacioAdmin>
      ) : vm.visibles.length === 0 ? (
        <VacioAdmin icono="search-x" titulo="Sin resultados"
          accion={<Boton variante="secundario" onClick={() => { vm.setTexto(''); vm.setVigencia('TODOS') }}>Ver todos</Boton>}>
          Ningún código coincide con la búsqueda o el filtro.
        </VacioAdmin>
      ) : (
        <div className={admin.tablaContenedor}>
          <table className={admin.tabla}>
            <thead>
              <tr>
                <th>Código</th><th>Descuento por pieza</th><th>Vigencia</th><th>Usos</th><th>Productos</th><th>Estado</th>
                <th><span className={admin.soloLectores}>Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {vm.visibles.map((codigo) => (
                <tr key={codigo.id} className={codigo.activo ? '' : admin.inactiva}>
                  <td><strong>{codigo.codigo}</strong></td>
                  <td className={admin.numero}>{formatearMonto(codigo.montoPorPieza)}</td>
                  <td>
                    <span className={admin.celdaPrincipal}>
                      <span>{codigo.fechaInicio ? formatearDia(codigo.fechaInicio) : 'Desde siempre'}</span>
                      <small>{codigo.fechaFin ? `hasta ${formatearDia(codigo.fechaFin)}` : 'Sin vencimiento'}</small>
                    </span>
                  </td>
                  <td className={admin.numero}>{textoUsos(codigo)}</td>
                  <td>
                    <span className={admin.celdaPrincipal} title={codigo.productos.map((p) => p.nombre).join(', ')}>
                      <span>{codigo.productos.length} {codigo.productos.length === 1 ? 'producto' : 'productos'}</span>
                      {codigo.productos[0] && <small>{codigo.productos[0].nombre}{codigo.productos.length > 1 ? '…' : ''}</small>}
                    </span>
                  </td>
                  <td><Insignia tono={TONO_VIGENCIA[codigo.vigencia]}>{ETIQUETA_VIGENCIA[codigo.vigencia]}</Insignia></td>
                  <td>
                    <div className={admin.celdaAcciones}>
                      <Boton variante="fantasma" icono={<Icono nombre="pencil" tamano={16} />} onClick={() => abrir(codigo)}>Editar</Boton>
                      <Boton variante="fantasma" icono={<Icono nombre={codigo.activo ? 'ban' : 'check'} tamano={16} />}
                        disabled={vm.guardando} onClick={() => void vm.cambiarEstado(codigo, !codigo.activo)}>
                        {codigo.activo ? 'Desactivar' : 'Activar'}
                      </Boton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {edicion && (
        <DialogoCodigo codigo={edicion.codigo} guardando={vm.guardando} error={vm.error} validar={vm.validar}
          buscarProductos={vm.buscarProductos} alGuardar={(borrador) => vm.guardar(edicion.codigo, borrador)}
          alCerrar={() => setEdicion(null)} />
      )}
    </PaginaAdmin>
  )
}
