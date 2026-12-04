/**
 * ViewModel de «Subcategorías»: estado del modelo y acciones para la vista.
 */

import { useEffect, useSyncExternalStore } from 'react'
import type { SubcategoriasAdminModel } from '../../aplicacion/SubcategoriasAdminModel'

export function useSubcategoriasAdmin(model: SubcategoriasAdminModel) {
  const estado = useSyncExternalStore(model.suscribir, model.obtenerEstado)

  useEffect(() => {
    void model.cargar()
  }, [model])

  return {
    ...estado,
    total: estado.lineas.reduce((suma, linea) => suma + linea.subcategorias.length, 0),
    recargar: () => model.cargar(),
    validar: model.validar.bind(model),
    guardar: model.guardar.bind(model),
    eliminar: model.eliminar.bind(model),
    limpiarAvisos: () => model.limpiarAvisos(),
  }
}
