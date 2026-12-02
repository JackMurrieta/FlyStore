/**
 * Adaptador HTTP de los empleados del panel (solo ADMIN).
 */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import type { IEmpleadosAdminService } from '../dominio/puertos/IEmpleadosAdminService'
import type { EmpleadoAdminTs, InvitacionEmpleadoTs } from '../dominio/EmpleadoAdminTs'
import type { EmpleadoAdminDTO } from '../aplicacion/dto/EmpleadosAdminDTO'
import { EmpleadoAdminMapper } from '../aplicacion/mappers/EmpleadoAdminMapper'

export class EmpleadosAdminHttpService implements IEmpleadosAdminService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async listar(): Promise<EmpleadoAdminTs[]> {
    return (await this.http.get<EmpleadoAdminDTO[]>(endpoints.adminEmpleados.lista())).map(EmpleadoAdminMapper.aEmpleadoTs)
  }

  async invitar(invitacion: InvitacionEmpleadoTs): Promise<EmpleadoAdminTs> {
    return EmpleadoAdminMapper.aEmpleadoTs(await this.http.post<EmpleadoAdminDTO>(
      endpoints.adminEmpleados.lista(), EmpleadoAdminMapper.aPeticion(invitacion)))
  }

  async cambiarEstado(id: number, activo: boolean): Promise<EmpleadoAdminTs> {
    return EmpleadoAdminMapper.aEmpleadoTs(await this.http.patch<EmpleadoAdminDTO>(endpoints.adminEmpleados.estado(id), { activo }))
  }
}
