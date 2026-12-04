import type { BorradorCuentaBancariaTs, CuentaBancariaTs } from '../../dominio/CuentaBancariaTs'
import { soloDigitos } from '../../dominio/ReglasCuentaBancaria'
import type { CuentaBancariaAdminDTO, GuardarCuentaBancariaPeticionDTO } from '../dto/CuentaBancariaDTO'

export const CuentaBancariaMapper = {
  aCuentaTs(dto: CuentaBancariaAdminDTO): CuentaBancariaTs {
    return {
      id: dto.id, banco: dto.banco ?? '', titular: dto.titular ?? '', numeroCuenta: dto.numero_cuenta ?? '',
      clabe: dto.clabe ?? '', activa: dto.activa === true,
    }
  },

  aPeticion(borrador: BorradorCuentaBancariaTs): GuardarCuentaBancariaPeticionDTO {
    return {
      banco: borrador.banco.trim().replace(/\s+/g, ' ') || null,
      titular: borrador.titular.trim().replace(/\s+/g, ' '),
      numero_cuenta: soloDigitos(borrador.numeroCuenta),
      clabe: soloDigitos(borrador.clabe),
      activa: borrador.activa,
    }
  },

  aBorrador(cuenta: CuentaBancariaTs): BorradorCuentaBancariaTs {
    return { banco: cuenta.banco, titular: cuenta.titular, numeroCuenta: cuenta.numeroCuenta, clabe: cuenta.clabe, activa: cuenta.activa }
  },
} as const
