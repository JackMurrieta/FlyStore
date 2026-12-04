import { describe, expect, it } from 'vitest'
import { bancoDeClabe, clabeValida, formatearClabe, soloDigitos, validarCuentaBancaria } from './ReglasCuentaBancaria'

const CLABE_BBVA = '012180001234567899'

describe('Reglas de cuenta bancaria (iguales al backend)', () => {
  it('valida el dígito verificador de la CLABE y propone el banco', () => {
    expect(clabeValida(CLABE_BBVA)).toBe(true)
    expect(clabeValida('072180001234567897')).toBe(true)
    expect(clabeValida('012180001234567890')).toBe(false)
    expect(clabeValida('01218000123456789')).toBe(false)
    expect(bancoDeClabe('072 180')).toBe('Banorte')
    expect(bancoDeClabe('999180001234567899')).toBeNull()
    expect(soloDigitos('0121-8000 1234')).toBe('012180001234')
    expect(formatearClabe(CLABE_BBVA)).toBe('012 180 00123456789 9')
  })

  it('pide banco solo si la CLABE no lo trae y revisa número de cuenta y titular', () => {
    const base = { banco: '', titular: 'FLY Store', numeroCuenta: '0123456789', clabe: CLABE_BBVA, activa: true }
    expect(validarCuentaBancaria(base, [], null)).toEqual({})
    expect(validarCuentaBancaria({ ...base, clabe: '999180001234567899' }, [], null).banco).toBe('Escribe el nombre del banco')
    expect(validarCuentaBancaria({ ...base, clabe: '0121' }, [], null).clabe).toBe('La CLABE tiene 18 dígitos (llevas 4)')
    expect(validarCuentaBancaria({ ...base, numeroCuenta: '123' }, [], null).numeroCuenta).toBe('Debe tener 10 u 11 dígitos')
    expect(validarCuentaBancaria({ ...base, titular: ' ' }, [], null).titular).toBe('Escribe el titular de la cuenta')
    const existente = { id: 3, banco: 'BBVA', titular: 'FLY', numeroCuenta: '0123456789', clabe: CLABE_BBVA, activa: true }
    expect(validarCuentaBancaria(base, [existente], null).clabe).toBe('Ya registraste esta CLABE')
    expect(validarCuentaBancaria(base, [existente], 3)).toEqual({})
  })
})
