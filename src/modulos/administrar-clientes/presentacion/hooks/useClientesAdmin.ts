/**
 * ViewModel de «Clientes»: lista, filtros, página y detalle abierto.
 */

import { useEffect, useSyncExternalStore } from 'react'
import type { ClientesAdminModel } from '../../aplicacion/ClientesAdminModel'
import { hayFiltrosClientes, totalPaginasClientes } from '../../dominio/ClienteAdminTs'

export function useClientesAdmin(model: ClientesAdminModel) {
  const estado = useSyncExternalStore(model.suscribir, model.obtenerEstado)

  useEffect(() => {
    void model.cargar()
    return () => model.cerrarDetalle()
  }, [model])

  return {
    ...estado,
    pagina: estado.criterios.pagina,
    totalPaginas: totalPaginasClientes(estado.total),
    hayFiltros: hayFiltrosClientes(estado.criterios),
    filtrar: model.filtrar.bind(model),
    limpiarFiltros: () => model.limpiarFiltros(),
    irAPagina: (pagina: number) => model.irAPagina(pagina),
    abrirDetalle: (id: number) => model.abrirDetalle(id),
    cerrarDetalle: () => model.cerrarDetalle(),
    cambiarTipo: model.cambiarTipo.bind(model),
    cambiarEstado: model.cambiarEstado.bind(model),
    limpiarAvisos: () => model.limpiarAvisos(),
  }
}
