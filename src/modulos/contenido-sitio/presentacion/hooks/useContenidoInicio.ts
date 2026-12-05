/**
 * ViewModel del inicio: pide el contenido al abrir la página y entrega lo que se debe pintar
 * (con respaldo para el carrusel si el backend no responde).
 */

import { useEffect, useSyncExternalStore } from 'react'
import { TEXTOS_PREDETERMINADOS } from '@compartido/contenido/useTextosSitio'
import type { ContenidoSitioModel } from '../../aplicacion/ContenidoSitioModel'
import { CARRUSEL_RESPALDO } from '../../dominio/ContenidoSitioTs'

export function useContenidoInicio(model: ContenidoSitioModel) {
  const estado = useSyncExternalStore(model.suscribir, model.obtenerEstado)

  useEffect(() => {
    void model.cargarInicio()
  }, [model])

  const { inicio, faseInicio } = estado
  const sinDatos = inicio === null
  const fallo = sinDatos && faseInicio === 'error'
  return {
    /** Primera carga sin nada que mostrar todavía. */
    cargando: sinDatos && !fallo,
    carrusel: inicio?.carrusel ?? (fallo ? CARRUSEL_RESPALDO : []),
    promociones: inicio?.promociones ?? [],
    filas: inicio?.filas ?? [],
    textos: inicio?.textos ?? (fallo ? TEXTOS_PREDETERMINADOS : null),
    /** Lo que el personal configuró de las tarjetas de las líneas; vacío = las de siempre. */
    lineas: inicio?.lineas ?? [],
  }
}
