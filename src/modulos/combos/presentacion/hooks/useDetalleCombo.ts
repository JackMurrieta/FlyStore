import { useEffect, useSyncExternalStore } from 'react'
import { useComprador } from '@modulos/consultar-catalogo/presentacion/hooks/useDetalleProducto'
import type { DetalleComboModel } from '../../aplicacion/DetalleComboModel'

/**
 * Detalle de un combo. {@code completarPendiente}: se volvió de iniciar sesión (la URL trae «agregar=1»)
 * y hay que agregar lo que quedó pendiente.
 */
export function useDetalleCombo(modelo: DetalleComboModel, idCombo: number, completarPendiente: boolean) {
  const estado = useSyncExternalStore(modelo.suscribir, modelo.obtenerEstado, modelo.obtenerEstado)
  const comprador = useComprador()

  useEffect(() => {
    if (Number.isInteger(idCombo) && idCombo > 0) void modelo.cargar(idCombo)
  }, [modelo, idCombo])

  const listo = estado.combo?.id === idCombo
  useEffect(() => {
    if (completarPendiente && listo && (comprador === 'cliente' || comprador === 'personal')) {
      void modelo.completarPendiente(comprador)
    }
  }, [modelo, completarPendiente, listo, comprador])

  return {
    ...estado,
    combo: listo ? estado.combo : null,
    comprador,
    cambiarCantidad: modelo.cambiarCantidad,
    agregar: () => modelo.agregarAlCarrito(comprador),
    cerrarDialogoSesion: modelo.cerrarDialogoSesion,
    cerrarAgregado: modelo.cerrarAgregado,
    reintentar: () => modelo.cargar(idCombo),
  }
}
