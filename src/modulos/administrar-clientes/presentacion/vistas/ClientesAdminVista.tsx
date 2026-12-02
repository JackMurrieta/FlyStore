/**
 * /admin/clientes · Compradores registrados: búsqueda por nombre, correo o teléfono, filtros por
 * tipo de cliente y estado de la cuenta, y su detalle. ADMIN y EMPLEADO.
 */

import { useState, type FormEvent } from 'react'
import { contenedor } from '@app/contenedor'
import { Boton, Campo, Chip, Icono, Insignia } from '@compartido/ui'
import { AvisosAdmin, PaginaAdmin, VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import { ETIQUETA_TIPO_CLIENTE, TIPOS_CLIENTE, type EstadoCuentaFiltroTs } from '../../dominio/ClienteAdminTs'
import { useClientesAdmin } from '../hooks/useClientesAdmin'
import { formatearFecha } from '../formato'
import { DialogoCliente } from './DialogoCliente'
import estilos from './ClientesAdminVista.module.css'

const ESTADOS: readonly { readonly valor: EstadoCuentaFiltroTs; readonly etiqueta: string }[] = [
  { valor: 'ACTIVO', etiqueta: 'Activas' },
  { valor: 'INACTIVO', etiqueta: 'Desactivadas' },
]

export default function ClientesAdminVista() {
  const vm = useClientesAdmin(contenedor.modelosAdmin.clientes)
  const [texto, setTexto] = useState(vm.criterios.texto)
  const [abierto, setAbierto] = useState(false)

  const buscar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void vm.filtrar({ texto })
  }
  const limpiar = () => {
    setTexto('')
    void vm.limpiarFiltros()
  }
  const verCliente = (id: number) => {
    vm.limpiarAvisos()
    setAbierto(true)
    void vm.abrirDetalle(id)
  }
  const cerrar = () => {
    setAbierto(false)
    vm.cerrarDetalle()
  }

  return (
    <PaginaAdmin titulo="Clientes"
      descripcion="Quién compra y con qué tipo de precio. Los datos personales solo los cambia el cliente desde su perfil."
      acciones={<span className={admin.ayuda}>{vm.total} {vm.total === 1 ? 'cliente' : 'clientes'}</span>}>

      <section className={admin.filtros} aria-label="Buscar y filtrar clientes">
        <form onSubmit={buscar}>
          <Campo type="search" value={texto} onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar por nombre, correo o teléfono" aria-label="Buscar clientes" />
          <Boton type="submit" variante="secundario" icono={<Icono nombre="search" tamano={18} />} disabled={vm.cargando}>Buscar</Boton>
        </form>
        <div className={admin.grupoChips} role="group" aria-label="Filtrar por tipo de cliente">
          {TIPOS_CLIENTE.map((tipo) => (
            <Chip key={tipo} activo={vm.criterios.tipo === tipo}
              onClick={() => void vm.filtrar({ tipo: vm.criterios.tipo === tipo ? null : tipo })}>
              {ETIQUETA_TIPO_CLIENTE[tipo]}
            </Chip>
          ))}
        </div>
        <div className={admin.grupoChips} role="group" aria-label="Filtrar por estado de la cuenta">
          {ESTADOS.map(({ valor, etiqueta }) => (
            <Chip key={valor} activo={vm.criterios.estado === valor}
              onClick={() => void vm.filtrar({ estado: vm.criterios.estado === valor ? null : valor })}>
              {etiqueta}
            </Chip>
          ))}
          {vm.hayFiltros && <Boton variante="fantasma" icono={<Icono nombre="x" tamano={16} />} onClick={limpiar}>Limpiar filtros</Boton>}
        </div>
      </section>

      <AvisosAdmin error={vm.error} mensaje={abierto ? null : vm.mensaje} alCerrar={vm.limpiarAvisos} />

      {vm.cargando && vm.clientes.length === 0 ? (
        <p className={admin.ayuda}>Cargando clientes…</p>
      ) : vm.clientes.length === 0 ? (
        <VacioAdmin icono="users" titulo={vm.hayFiltros ? 'Sin resultados' : 'Aún no hay clientes'}
          accion={vm.hayFiltros ? <Boton variante="secundario" onClick={limpiar}>Limpiar filtros</Boton> : undefined}>
          {vm.hayFiltros ? 'Ningún cliente coincide con la búsqueda.' : 'Aquí aparecerán quienes se registren en la tienda.'}
        </VacioAdmin>
      ) : (
        <div className={admin.tablaContenedor}>
          <table className={admin.tabla}>
            <thead>
              <tr><th>Cliente</th><th>Teléfono</th><th>Tipo</th><th>Pedidos</th><th>Registro</th><th>Cuenta</th>
                <th><span className={admin.soloLectores}>Acciones</span></th></tr>
            </thead>
            <tbody>
              {vm.clientes.map((cliente) => (
                <tr key={cliente.id} className={cliente.activo ? '' : admin.inactiva}>
                  <td>
                    <button type="button" className={estilos.cliente} onClick={() => verCliente(cliente.id)}>
                      <strong>{cliente.nombreCompleto}</strong>
                      <small>{cliente.correo}</small>
                    </button>
                  </td>
                  <td className={admin.numero}>{cliente.telefono ?? '—'}</td>
                  <td>{ETIQUETA_TIPO_CLIENTE[cliente.tipo]}</td>
                  <td className={admin.numero}>{cliente.pedidos}</td>
                  <td className={admin.numero}>{formatearFecha(cliente.fechaRegistro)}</td>
                  <td>{cliente.activo ? <Insignia tono="exito">Activa</Insignia> : <Insignia tono="error">Desactivada</Insignia>}</td>
                  <td>
                    <div className={admin.celdaAcciones}>
                      <Boton variante="fantasma" icono={<Icono nombre="eye" tamano={16} />} onClick={() => verCliente(cliente.id)}>Ver</Boton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {vm.totalPaginas > 1 && vm.clientes.length > 0 && (
        <nav className={admin.paginacion} aria-label="Páginas de clientes">
          <Boton variante="secundario" icono={<Icono nombre="chevron-left" tamano={16} />}
            onClick={() => void vm.irAPagina(vm.pagina - 1)} disabled={vm.cargando || vm.pagina <= 1}>Anterior</Boton>
          <span className={admin.ayuda} aria-live="polite">Página {vm.pagina} de {vm.totalPaginas}</span>
          <Boton variante="secundario" onClick={() => void vm.irAPagina(vm.pagina + 1)}
            disabled={vm.cargando || vm.pagina >= vm.totalPaginas}>Siguiente</Boton>
        </nav>
      )}

      {abierto && (
        <DialogoCliente detalle={vm.detalle} cargando={vm.cargandoDetalle} guardando={vm.guardando}
          error={vm.errorDetalle} mensaje={vm.mensaje} alCambiarTipo={vm.cambiarTipo} alCambiarEstado={vm.cambiarEstado}
          alCerrar={cerrar} />
      )}
    </PaginaAdmin>
  )
}
