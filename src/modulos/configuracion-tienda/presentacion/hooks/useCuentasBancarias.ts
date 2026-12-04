/**
 * ViewModel de «Configuración · Cuentas bancarias»: estado del modelo y acciones para la vista.
 */

import { useEffect, useSyncExternalStore } from 'react'
import type { CuentasBancariasModel } from '../../aplicacion/CuentasBancariasModel'

export function useCuentasBancarias(model: CuentasBancariasModel) {
  const estado = useSyncExternalStore(model.suscribir, model.obtenerEstado)

  useEffect(() => {
    void model.cargar()
  }, [model])

  return {
    ...estado,
    hayActiva: estado.cuentas.some((c) => c.activa),
    recargar: () => model.cargar(),
    validar: model.validar.bind(model),
    guardar: model.guardar.bind(model),
    activar: model.activar.bind(model),
    eliminar: model.eliminar.bind(model),
    limpiarAvisos: () => model.limpiarAvisos(),
  }
}
