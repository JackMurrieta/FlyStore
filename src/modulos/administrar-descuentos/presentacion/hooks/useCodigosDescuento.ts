/**
 * ViewModel de «Códigos de descuento»: lista filtrada por vigencia y texto, y acciones.
 */

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { CodigosDescuentoModel } from '../../aplicacion/CodigosDescuentoModel'
import type { FiltroVigenciaTs } from '../../dominio/CodigoDescuentoTs'

export function useCodigosDescuento(model: CodigosDescuentoModel) {
  const estado = useSyncExternalStore(model.suscribir, model.obtenerEstado)
  const [texto, setTexto] = useState('')
  const [vigencia, setVigencia] = useState<FiltroVigenciaTs>('TODOS')

  useEffect(() => {
    void model.cargar()
  }, [model])

  const visibles = useMemo(() => {
    const buscado = texto.trim().toUpperCase()
    return estado.codigos.filter((c) => (vigencia === 'TODOS' || c.vigencia === vigencia)
      && (!buscado || c.codigo.includes(buscado) || c.productos.some((p) => p.nombre.toUpperCase().includes(buscado))))
  }, [estado.codigos, texto, vigencia])

  return {
    ...estado,
    visibles,
    texto,
    setTexto,
    vigencia,
    setVigencia,
    validar: model.validar.bind(model),
    guardar: model.guardar.bind(model),
    cambiarEstado: model.cambiarEstado.bind(model),
    buscarProductos: model.buscarProductos,
    limpiarAvisos: () => model.limpiarAvisos(),
  }
}
