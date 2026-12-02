/**
 * ViewModel de «Marcas»: estado del modelo y acciones para la vista.
 */

import { useEffect, useSyncExternalStore } from 'react'
import type { MarcasAdminModel } from '../../aplicacion/MarcasAdminModel'

export function useMarcasAdmin(model: MarcasAdminModel) {
  const estado = useSyncExternalStore(model.suscribir, model.obtenerEstado)

  useEffect(() => {
    void model.cargar()
  }, [model])

  return {
    ...estado,
    activas: estado.marcas.filter((m) => m.activa).length,
    recargar: () => model.cargar(),
    validar: model.validar.bind(model),
    guardar: model.guardar.bind(model),
    cambiarEstado: model.cambiarEstado.bind(model),
    eliminar: model.eliminar.bind(model),
    limpiarAvisos: () => model.limpiarAvisos(),
  }
}
