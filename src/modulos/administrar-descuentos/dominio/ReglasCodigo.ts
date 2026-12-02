/**
 * Reglas del formulario de códigos de descuento (las mismas que aplica el backend).
 */

import type { BorradorCodigoTs, CodigoDescuentoTs } from './CodigoDescuentoTs'

export const TEXTO_CODIGO = /^[A-Z0-9_-]{3,30}$/
export const MONTO_MAXIMO = 100_000
export const MAX_USOS = 1_000_000
export const MAX_PRODUCTOS_CODIGO = 100

export interface ErroresCodigo {
  readonly codigo?: string
  readonly monto?: string
  readonly fechaFin?: string
  readonly limiteUsos?: string
  readonly productos?: string
}

/** El código se guarda en mayúsculas y sin espacios. */
export function normalizarCodigo(texto: string): string {
  return texto.trim().toUpperCase().replace(/\s+/g, '')
}

export function validarCodigo(
  borrador: BorradorCodigoTs, existentes: readonly CodigoDescuentoTs[], actual: CodigoDescuentoTs | null,
): ErroresCodigo {
  const errores: Record<string, string> = {}
  const codigo = normalizarCodigo(borrador.codigo)
  if (!TEXTO_CODIGO.test(codigo)) errores.codigo = 'De 3 a 30 letras, números, guiones o guiones bajos'
  else if (existentes.some((c) => c.id !== actual?.id && c.codigo === codigo)) errores.codigo = 'Ya existe un código igual'

  const monto = Number(borrador.monto.replace(',', '.'))
  if (!borrador.monto.trim() || !Number.isFinite(monto) || monto <= 0) errores.monto = 'Escribe un descuento mayor a $0'
  else if (monto > MONTO_MAXIMO || !/^\d+([.,]\d{1,2})?$/.test(borrador.monto.trim())) errores.monto = 'Usa máximo dos decimales'

  if (borrador.fechaInicio && borrador.fechaFin && borrador.fechaFin < borrador.fechaInicio)
    errores.fechaFin = 'Debe ser igual o posterior al inicio'

  if (borrador.limiteUsos.trim()) {
    const limite = Number(borrador.limiteUsos)
    if (!Number.isInteger(limite) || limite < 1 || limite > MAX_USOS) errores.limiteUsos = `Un número entero de 1 a ${MAX_USOS.toLocaleString('es-MX')}`
    else if (actual && limite < actual.usos) errores.limiteUsos = `Ya se usó ${actual.usos} veces; el límite no puede ser menor`
  }

  if (borrador.productos.length === 0) errores.productos = 'Elige al menos un producto'
  else if (borrador.productos.length > MAX_PRODUCTOS_CODIGO) errores.productos = `Elige máximo ${MAX_PRODUCTOS_CODIGO} productos`
  return errores
}

export function sinErrores(errores: object): boolean {
  return Object.values(errores).every((valor) => !valor)
}

/** Formulario lleno con los datos del código que se edita. */
export function aBorrador(codigo: CodigoDescuentoTs): BorradorCodigoTs {
  return {
    codigo: codigo.codigo,
    monto: String(codigo.montoPorPieza),
    fechaInicio: codigo.fechaInicio ?? '',
    fechaFin: codigo.fechaFin ?? '',
    limiteUsos: codigo.limiteUsos === null ? '' : String(codigo.limiteUsos),
    activo: codigo.activo,
    productos: codigo.productos,
  }
}

/** «3 de 100 usos» o «3 usos (sin límite)». */
export function textoUsos(codigo: CodigoDescuentoTs): string {
  return codigo.limiteUsos === null ? `${codigo.usos} (sin límite)` : `${codigo.usos} de ${codigo.limiteUsos}`
}
