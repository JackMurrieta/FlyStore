/** Contratos de /api/admin/configuracion/cuentas-bancarias (snake_case, como los envía el backend). */

export interface CuentaBancariaAdminDTO {
  readonly id: number
  readonly banco: string
  readonly titular: string
  readonly numero_cuenta: string
  readonly clabe: string
  readonly activa: boolean
}

export interface GuardarCuentaBancariaPeticionDTO {
  /** Vacío: el backend lo toma de la CLABE. */
  readonly banco: string | null
  readonly titular: string
  readonly numero_cuenta: string
  readonly clabe: string
  readonly activa: boolean
}
