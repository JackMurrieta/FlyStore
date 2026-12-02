/**
 * ViewModel de «Empleados».
 */

import { useEffect, useSyncExternalStore } from 'react'
import type { EmpleadosAdminModel } from '../../aplicacion/EmpleadosAdminModel'

export function useEmpleadosAdmin(model: EmpleadosAdminModel) {
  const estado = useSyncExternalStore(model.suscribir, model.obtenerEstado)

  useEffect(() => {
    void model.cargar()
  }, [model])

  return {
    ...estado,
    activos: estado.empleados.filter((e) => e.activo).length,
    validar: model.validar.bind(model),
    invitar: model.invitar.bind(model),
    cambiarEstado: model.cambiarEstado.bind(model),
    limpiarAvisos: () => model.limpiarAvisos(),
  }
}
