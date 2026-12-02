/**
 * Adaptador HTTP del contenido público del sitio (sin sesión; la cookie, si existe, solo cambia
 * el precio de las tarjetas al del tipo de cliente).
 */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import type { TextosTiendaTs } from '@compartido/contenido/TextosTiendaTs'
import type { IContenidoSitioGateway } from '../dominio/puertos/IContenidoSitioGateway'
import type { ContenidoInicioTs } from '../dominio/ContenidoSitioTs'
import type { ContenidoInicioDTO, TextosSitioDTO } from '../aplicacion/dto/ContenidoSitioDTO'
import { ContenidoSitioMapper } from '../aplicacion/mappers/ContenidoSitioMapper'

export class ContenidoSitioHttpGateway implements IContenidoSitioGateway {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async obtenerInicio(): Promise<ContenidoInicioTs> {
    return ContenidoSitioMapper.aInicioTs(await this.http.get<ContenidoInicioDTO>(endpoints.contenido.inicio(), { timeout: 15000 }))
  }

  async obtenerTextos(): Promise<TextosTiendaTs> {
    return ContenidoSitioMapper.aTextosTs((await this.http.get<TextosSitioDTO>(endpoints.contenido.sitio(), { timeout: 15000 })).textos)
  }
}
