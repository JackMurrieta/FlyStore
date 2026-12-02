/**
 * Convierte cualquier error de una llamada al backend en el ErrorTs que muestran las vistas.
 * Lo usan los modelos del panel «Administrar tienda».
 */

import type { ErrorTs } from '@compartido/tipos/ErrorTs'
import { ErrorApi } from '@infraestructura/http/ErrorApi'

export function aErrorTs(error: unknown): ErrorTs {
  if (error instanceof ErrorApi) {
    const tipo = error.tipo.toLowerCase()
    return {
      mensaje: error.message,
      tipo: tipo === 'validacion' || tipo === 'negocio' || tipo === 'red' ? tipo : 'desconocido',
    }
  }
  return { mensaje: 'Ocurrió un error inesperado. Intenta de nuevo.', tipo: 'desconocido' }
}

/** Código HTTP del error del backend (409 = otra persona ya lo cambió, 404 = ya no existe). */
export function estadoHttp(error: unknown): number | undefined {
  return error instanceof ErrorApi ? error.statusHTTP : undefined
}
