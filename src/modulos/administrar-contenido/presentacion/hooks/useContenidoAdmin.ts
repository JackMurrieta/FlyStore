/**
 * ViewModel de «Contenido del sitio».
 */

import { useEffect, useSyncExternalStore } from 'react'
import type { ContenidoAdminModel } from '../../aplicacion/ContenidoAdminModel'

export function useContenidoAdmin(model: ContenidoAdminModel) {
  const estado = useSyncExternalStore(model.suscribir, model.obtenerEstado)

  useEffect(() => {
    void model.cargar()
  }, [model])

  return { estado, model }
}
