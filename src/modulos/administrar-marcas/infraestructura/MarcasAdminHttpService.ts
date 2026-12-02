/**
 * Adaptador HTTP de las marcas del panel. Alta y edición en multipart: parte «marca» (JSON) y
 * parte opcional «logo» (archivo).
 */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import type { IMarcasAdminService } from '../dominio/puertos/IMarcasAdminService'
import type { BorradorMarcaTs, MarcaAdminTs } from '../dominio/MarcaAdminTs'
import type { MarcaAdminDTO } from '../aplicacion/dto/MarcaAdminDTO'
import { MarcaAdminMapper } from '../aplicacion/mappers/MarcaAdminMapper'

export class MarcasAdminHttpService implements IMarcasAdminService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async listar(): Promise<MarcaAdminTs[]> {
    const marcas = await this.http.get<MarcaAdminDTO[]>(endpoints.adminMarcas.lista())
    return marcas.map(MarcaAdminMapper.aMarcaTs)
  }

  async crear(borrador: BorradorMarcaTs): Promise<MarcaAdminTs> {
    return MarcaAdminMapper.aMarcaTs(await this.http.post<MarcaAdminDTO>(endpoints.adminMarcas.lista(), formulario(borrador)))
  }

  async editar(id: number, borrador: BorradorMarcaTs): Promise<MarcaAdminTs> {
    return MarcaAdminMapper.aMarcaTs(await this.http.put<MarcaAdminDTO>(endpoints.adminMarcas.marca(id), formulario(borrador)))
  }

  async eliminar(id: number): Promise<void> {
    await this.http.delete<void>(endpoints.adminMarcas.marca(id))
  }
}

function formulario(borrador: BorradorMarcaTs): FormData {
  const form = new FormData()
  form.append('marca', new Blob([JSON.stringify(MarcaAdminMapper.aPeticion(borrador))], { type: 'application/json' }), 'marca.json')
  if (borrador.logo) form.append('logo', borrador.logo, borrador.logo.name)
  return form
}
