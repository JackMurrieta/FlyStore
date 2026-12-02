import { describe, expect, it } from 'vitest'
import { BORRADOR_VACIO, type CodigoDescuentoTs } from './CodigoDescuentoTs'
import { normalizarCodigo, validarCodigo } from './ReglasCodigo'

const producto = { id: 1, clave: 'G1', nombre: 'Gorra', estado: 'PUBLICADO', imagenUrl: null }
const existente: CodigoDescuentoTs = {
  id: 9, codigo: 'VERANO', montoPorPieza: 50, fechaInicio: null, fechaFin: null, limiteUsos: 10, usos: 4,
  activo: true, fechaCreacion: null, vigencia: 'VIGENTE', productos: [producto],
}

describe('Reglas de los códigos de descuento', () => {
  it('normaliza el código a mayúsculas sin espacios', () => {
    expect(normalizarCodigo(' buen fin ')).toBe('BUENFIN')
  })

  it('pide código, monto con dos decimales y al menos un producto', () => {
    const errores = validarCodigo({ ...BORRADOR_VACIO, codigo: 'A', monto: '10.123' }, [], null)
    expect(Object.keys(errores).sort()).toEqual(['codigo', 'monto', 'productos'])
    expect(validarCodigo({ ...BORRADOR_VACIO, codigo: 'NAVIDAD', monto: '25,5', productos: [producto] }, [], null)).toEqual({})
  })

  it('no repite códigos, el fin no va antes del inicio y el límite no baja de los usos', () => {
    const base = { ...BORRADOR_VACIO, codigo: 'VERANO', monto: '50', productos: [producto] }
    expect(validarCodigo(base, [existente], null).codigo).toMatch(/Ya existe/)
    expect(validarCodigo(base, [existente], existente)).toEqual({})
    expect(validarCodigo({ ...base, fechaInicio: '2026-12-10', fechaFin: '2026-12-01' }, [], existente).fechaFin).toBeDefined()
    expect(validarCodigo({ ...base, limiteUsos: '3' }, [], existente).limiteUsos).toMatch(/4 veces/)
  })
})
