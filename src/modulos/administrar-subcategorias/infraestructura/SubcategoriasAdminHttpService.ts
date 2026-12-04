/**
 * Adaptador HTTP de las subcategorías del panel (JSON).
 */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import type { ISubcategoriasAdminService } from '../dominio/puertos/ISubcategoriasAdminService'
import type { BorradorSubcategoriaTs, LineaSubcategoriasTs, SubcategoriaAdminTs } from '../dominio/SubcategoriaAdminTs'
import type { CategoriaSubcategoriasDTO, SubcategoriaAdminDTO } from '../aplicacion/dto/SubcategoriaAdminDTO'
import { SubcategoriaAdminMapper } from '../aplicacion/mappers/SubcategoriaAdminMapper'

export class SubcategoriasAdminHttpService implements ISubcategoriasAdminService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async listar(): Promise<LineaSubcategoriasTs[]> {
    const lineas = await this.http.get<CategoriaSubcategoriasDTO[]>(endpoints.adminSubcategorias.lista())
    return lineas.map(SubcategoriaAdminMapper.aLineaTs)
  }

  async crear(borrador: BorradorSubcategoriaTs): Promise<SubcategoriaAdminTs> {
    return SubcategoriaAdminMapper.aSubcategoriaTs(await this.http.post<SubcategoriaAdminDTO>(
      endpoints.adminSubcategorias.lista(), SubcategoriaAdminMapper.aPeticion(borrador)))
  }

  async editar(id: number, borrador: BorradorSubcategoriaTs): Promise<SubcategoriaAdminTs> {
    return SubcategoriaAdminMapper.aSubcategoriaTs(await this.http.put<SubcategoriaAdminDTO>(
      endpoints.adminSubcategorias.subcategoria(id), SubcategoriaAdminMapper.aPeticion(borrador)))
  }

  async eliminar(id: number): Promise<void> {
    await this.http.delete<void>(endpoints.adminSubcategorias.subcategoria(id))
  }
}
