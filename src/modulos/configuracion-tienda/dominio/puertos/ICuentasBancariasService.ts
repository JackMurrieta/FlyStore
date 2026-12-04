/**
 * Puerto: cuentas bancarias de la tienda (Configuración, solo ADMIN). Lo implementa CuentasBancariasHttpService.
 * Habla en tipos Ts; lanza ErrorApi ante respuestas 4xx/5xx.
 */

import type { BorradorCuentaBancariaTs, CuentaBancariaTs } from '../CuentaBancariaTs'

export interface ICuentasBancariasService {
  /** GET /api/admin/configuracion/cuentas-bancarias */
  listar(): Promise<CuentaBancariaTs[]>
  /** POST · 409 si la CLABE ya está registrada */
  crear(borrador: BorradorCuentaBancariaTs): Promise<CuentaBancariaTs>
  /** PUT /{id} · activa = true desactiva las demás */
  editar(id: number, borrador: BorradorCuentaBancariaTs): Promise<CuentaBancariaTs>
  /** DELETE /{id} */
  eliminar(id: number): Promise<void>
}
