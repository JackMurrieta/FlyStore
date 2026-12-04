/**
 * Reglas de una cuenta bancaria mexicana (las mismas que valida el backend): CLABE de 18 dígitos con
 * dígito verificador, número de cuenta de 10 u 11 dígitos, titular obligatorio. El banco se propone
 * con los 3 primeros dígitos de la CLABE.
 */

import type { BorradorCuentaBancariaTs, CuentaBancariaTs } from './CuentaBancariaTs'

export const MAX_BANCO = 60
export const MAX_TITULAR = 120
const PESOS = [3, 7, 1]

/** Bancos por los 3 primeros dígitos de la CLABE (claves de Banxico más comunes). */
const BANCOS: Readonly<Record<string, string>> = {
  '002': 'Banamex', '012': 'BBVA', '014': 'Santander', '021': 'HSBC', '030': 'BanBajío', '036': 'Inbursa',
  '042': 'Mifel', '044': 'Scotiabank', '058': 'Banregio', '059': 'Invex', '062': 'Afirme', '072': 'Banorte',
  '127': 'Banco Azteca', '130': 'Compartamos', '132': 'Multiva', '136': 'Intercam', '137': 'BanCoppel',
  '138': 'ABC Capital', '166': 'Banco del Bienestar', '638': 'Nu México', '646': 'STP', '722': 'Mercado Pago',
  '728': 'Spin by OXXO',
}

export interface ErroresCuentaBancaria {
  readonly banco?: string
  readonly titular?: string
  readonly numeroCuenta?: string
  readonly clabe?: string
}

/** Solo dígitos (quita espacios, guiones y cualquier otro carácter). */
export function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, '')
}

export function clabeValida(clabe: string): boolean {
  if (!/^\d{18}$/.test(clabe)) return false
  let suma = 0
  for (let i = 0; i < 17; i++) suma += (Number(clabe[i]) * (PESOS[i % 3] ?? 0)) % 10
  return (10 - (suma % 10)) % 10 === Number(clabe[17])
}

export function bancoDeClabe(clabe: string): string | null {
  const digitos = soloDigitos(clabe)
  return digitos.length >= 3 ? BANCOS[digitos.slice(0, 3)] ?? null : null
}

/** 012 180 00123456789 9 · banco, plaza, cuenta y dígito verificador. */
export function formatearClabe(clabe: string): string {
  const d = soloDigitos(clabe)
  return d.length === 18 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 17)} ${d.slice(17)}` : d
}

export function validarCuentaBancaria(borrador: BorradorCuentaBancariaTs, otras: readonly CuentaBancariaTs[],
  idActual: number | null): ErroresCuentaBancaria {
  const errores: { banco?: string; titular?: string; numeroCuenta?: string; clabe?: string } = {}
  const clabe = soloDigitos(borrador.clabe)
  if (!clabe) errores.clabe = 'Escribe la CLABE'
  else if (clabe.length !== 18) errores.clabe = `La CLABE tiene 18 dígitos (llevas ${clabe.length})`
  else if (!clabeValida(clabe)) errores.clabe = 'La CLABE no es válida; revisa los dígitos'
  else if (otras.some((c) => c.id !== idActual && c.clabe === clabe)) errores.clabe = 'Ya registraste esta CLABE'

  const banco = borrador.banco.trim()
  if (!banco && !bancoDeClabe(clabe)) errores.banco = 'Escribe el nombre del banco'
  else if (banco.length > MAX_BANCO) errores.banco = `Máximo ${MAX_BANCO} caracteres`

  const titular = borrador.titular.trim()
  if (!titular) errores.titular = 'Escribe el titular de la cuenta'
  else if (titular.length > MAX_TITULAR) errores.titular = `Máximo ${MAX_TITULAR} caracteres`

  if (!/^\d{10,11}$/.test(soloDigitos(borrador.numeroCuenta))) errores.numeroCuenta = 'Debe tener 10 u 11 dígitos'
  return errores
}

export function sinErrores(errores: object): boolean {
  return Object.values(errores).every((valor) => !valor)
}

/** La activa primero y luego en el orden en que se registraron. */
export function ordenarCuentas(cuentas: readonly CuentaBancariaTs[]): CuentaBancariaTs[] {
  return [...cuentas].sort((a, b) => Number(b.activa) - Number(a.activa) || a.id - b.id)
}
