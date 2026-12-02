/**
 * Adaptador HTTP de los clientes del panel.
 */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import type { IClientesAdminService } from '../dominio/puertos/IClientesAdminService'
import type {
  ClienteAdminTs, ClienteDetalleTs, CriteriosClientesTs, PaginaClientesTs, TipoClienteTs,
} from '../dominio/ClienteAdminTs'
import type { ClienteAdminDTO, ClienteDetalleAdminDTO, PaginaClientesDTO } from '../aplicacion/dto/ClientesAdminDTO'
import { ClienteAdminMapper } from '../aplicacion/mappers/ClienteAdminMapper'

export class ClientesAdminHttpService implements IClientesAdminService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async buscar(criterios: CriteriosClientesTs): Promise<PaginaClientesTs> {
    const respuesta = await this.http.get<PaginaClientesDTO>(endpoints.adminClientes.listar(ClienteAdminMapper.aConsulta(criterios)))
    return ClienteAdminMapper.aPaginaTs(respuesta)
  }

  async obtenerDetalle(id: number): Promise<ClienteDetalleTs> {
    return ClienteAdminMapper.aDetalleTs(await this.http.get<ClienteDetalleAdminDTO>(endpoints.adminClientes.detalle(id)))
  }

  async cambiarTipo(id: number, tipo: TipoClienteTs): Promise<ClienteAdminTs> {
    return ClienteAdminMapper.aClienteTs(await this.http.patch<ClienteAdminDTO>(endpoints.adminClientes.tipo(id), { tipo }))
  }

  async cambiarEstado(id: number, activo: boolean): Promise<ClienteAdminTs> {
    return ClienteAdminMapper.aClienteTs(await this.http.patch<ClienteAdminDTO>(endpoints.adminClientes.estado(id), { activo }))
  }
}
