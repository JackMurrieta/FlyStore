import { useEffect, useSyncExternalStore } from 'react'
import type { CombosTiendaModel } from '../../aplicacion/CombosTiendaModel'

/** Combos a la venta para la página /combos y la fila del inicio. */
export function useCombos(modelo: CombosTiendaModel) {
  const estado = useSyncExternalStore(modelo.suscribir, modelo.obtenerEstado, modelo.obtenerEstado)
  useEffect(() => {
    void modelo.cargar()
  }, [modelo])
  return { ...estado, recargar: modelo.cargar }
}
