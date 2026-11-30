/**
 * Implementación HTTP del servicio de usuario
 * Adaptador de infraestructura (Hexagonal Architecture)
 */

import type { IUsuarioService } from '../dominio/puertos/IUsuarioService'
import type { AccesoTs } from '../dominio/AccesoTs'
import type { HttpClient } from '@infraestructura/http/HttpClient'
import { ErrorApi } from '@infraestructura/http/ErrorApi'
import type { AccesoDTO } from '../aplicacion/dto/AccesoDTO'
import { AccesoMapper } from '../aplicacion/mappers/AccesoMapper'
import * as endpoints from '@infraestructura/http/endpoints'

export class UsuarioHttpService implements IUsuarioService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  /**
   * La cookie de acceso dura cerca de una hora y la de renovación 30 días. Si /yo responde 401
   * (al recargar la página con el acceso ya vencido), se renueva la sesión y se pregunta una vez
   * más. Un visitante sin sesión no tiene qué renovar: se conserva el 401 original.
   */
  async obtenerUsuarioActual(): Promise<AccesoTs> {
    try {
      return await this.pedirUsuario()
    } catch (error) {
      const sinSesion = error instanceof ErrorApi && error.statusHTTP === 401
      if (sinSesion && await this.http.renovarSesion()) return this.pedirUsuario()
      throw error
    }
  }

  private async pedirUsuario(): Promise<AccesoTs> {
    const respuesta = await this.http.get<AccesoDTO>(endpoints.auth.yo())
    return AccesoMapper.aTs(respuesta)
  }
}
