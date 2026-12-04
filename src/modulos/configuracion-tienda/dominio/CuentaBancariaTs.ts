/**
 * Configuración · Cuentas bancarias de la tienda para pagos por transferencia.
 * Solo una está activa: la que el cliente ve en el checkout.
 */
export interface CuentaBancariaTs {
  readonly id: number
  readonly banco: string
  readonly titular: string
  readonly numeroCuenta: string
  readonly clabe: string
  readonly activa: boolean
}

/** Lo que se captura en el formulario de alta o edición. */
export interface BorradorCuentaBancariaTs {
  readonly banco: string
  readonly titular: string
  readonly numeroCuenta: string
  readonly clabe: string
  readonly activa: boolean
}

export interface EstadoCuentasBancariasTs {
  readonly cuentas: readonly CuentaBancariaTs[]
  readonly cargando: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly mensaje: string | null
}

export const ESTADO_INICIAL_CUENTAS: EstadoCuentasBancariasTs = {
  cuentas: [], cargando: false, guardando: false, error: null, mensaje: null,
}
