/**
 * Adaptador HTTP de las cuentas bancarias de la tienda (JSON).
 */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import type { ICuentasBancariasService } from '../dominio/puertos/ICuentasBancariasService'
import type { BorradorCuentaBancariaTs, CuentaBancariaTs } from '../dominio/CuentaBancariaTs'
import type { CuentaBancariaAdminDTO } from '../aplicacion/dto/CuentaBancariaDTO'
import { CuentaBancariaMapper } from '../aplicacion/mappers/CuentaBancariaMapper'

export class CuentasBancariasHttpService implements ICuentasBancariasService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async listar(): Promise<CuentaBancariaTs[]> {
    const cuentas = await this.http.get<CuentaBancariaAdminDTO[]>(endpoints.adminConfiguracion.cuentasBancarias())
    return cuentas.map(CuentaBancariaMapper.aCuentaTs)
  }

  async crear(borrador: BorradorCuentaBancariaTs): Promise<CuentaBancariaTs> {
    return CuentaBancariaMapper.aCuentaTs(await this.http.post<CuentaBancariaAdminDTO>(
      endpoints.adminConfiguracion.cuentasBancarias(), CuentaBancariaMapper.aPeticion(borrador)))
  }

  async editar(id: number, borrador: BorradorCuentaBancariaTs): Promise<CuentaBancariaTs> {
    return CuentaBancariaMapper.aCuentaTs(await this.http.put<CuentaBancariaAdminDTO>(
      endpoints.adminConfiguracion.cuentaBancaria(id), CuentaBancariaMapper.aPeticion(borrador)))
  }

  async eliminar(id: number): Promise<void> {
    await this.http.delete<void>(endpoints.adminConfiguracion.cuentaBancaria(id))
  }
}
