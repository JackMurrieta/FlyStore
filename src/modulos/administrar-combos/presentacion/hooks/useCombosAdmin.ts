/** ViewModel de «Combos»: estado del modelo y acciones para la vista. */

import { useEffect, useSyncExternalStore } from 'react'
import type { CombosAdminModel } from '../../aplicacion/CombosAdminModel'

export function useCombosAdmin(model: CombosAdminModel) {
  const estado = useSyncExternalStore(model.suscribir, model.obtenerEstado)

  useEffect(() => {
    void model.cargar()
  }, [model])

  return {
    ...estado,
    recargar: () => model.cargar(),
    validar: model.validar.bind(model),
    guardar: model.guardar.bind(model),
    cambiarActivo: model.cambiarActivo.bind(model),
    darDeBaja: model.darDeBaja.bind(model),
    buscarProductos: model.buscarProductos,
    obtenerProducto: model.obtenerProducto,
    limpiarAvisos: () => model.limpiarAvisos(),
  }
}
