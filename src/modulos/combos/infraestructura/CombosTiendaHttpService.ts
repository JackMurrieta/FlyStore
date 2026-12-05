/** Adaptador HTTP de los combos de la tienda (GET públicos). */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import type { ICombosTiendaService } from '../dominio/puertos/ICombosTiendaService'
import type { ComboTiendaTs } from '../dominio/ComboTiendaTs'
import type { ComboTiendaDTO } from '../aplicacion/dto/ComboTiendaDTO'
import { ComboTiendaMapper } from '../aplicacion/mappers/ComboTiendaMapper'

export class CombosTiendaHttpService implements ICombosTiendaService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async listar(): Promise<ComboTiendaTs[]> {
    const combos = await this.http.get<ComboTiendaDTO[]>(endpoints.combos.lista())
    return combos.map(ComboTiendaMapper.aComboTs)
  }

  async obtener(id: number): Promise<ComboTiendaTs> {
    return ComboTiendaMapper.aComboTs(await this.http.get<ComboTiendaDTO>(endpoints.combos.combo(id)))
  }
}
