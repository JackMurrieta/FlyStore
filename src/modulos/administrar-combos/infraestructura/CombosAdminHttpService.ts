/**
 * Adaptador HTTP de los combos del panel. Alta y edición en multipart: parte «combo» (JSON) y
 * parte opcional «imagen» (archivo).
 */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import { buscarProductosReferencia } from '@infraestructura/http/productosReferencia'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { ICombosAdminService } from '../dominio/puertos/ICombosAdminService'
import type { BajaComboTs, BorradorComboTs, ComboAdminTs, ProductoConVariantesTs } from '../dominio/ComboAdminTs'
import type { BajaComboDTO, ComboAdminDTO, ProductoParaComboDTO } from '../aplicacion/dto/ComboAdminDTO'
import { ComboAdminMapper } from '../aplicacion/mappers/ComboAdminMapper'

export class CombosAdminHttpService implements ICombosAdminService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async listar(): Promise<ComboAdminTs[]> {
    const combos = await this.http.get<ComboAdminDTO[]>(endpoints.adminCombos.lista())
    return combos.map(ComboAdminMapper.aComboTs)
  }

  async crear(borrador: BorradorComboTs): Promise<ComboAdminTs> {
    return ComboAdminMapper.aComboTs(await this.http.post<ComboAdminDTO>(endpoints.adminCombos.lista(), formulario(borrador)))
  }

  async editar(id: number, borrador: BorradorComboTs): Promise<ComboAdminTs> {
    return ComboAdminMapper.aComboTs(await this.http.put<ComboAdminDTO>(endpoints.adminCombos.combo(id), formulario(borrador)))
  }

  async darDeBaja(id: number): Promise<BajaComboTs> {
    return ComboAdminMapper.aBajaTs(await this.http.delete<BajaComboDTO>(endpoints.adminCombos.combo(id)))
  }

  buscarProductos(texto: string): Promise<ProductoReferenciaTs[]> {
    return buscarProductosReferencia(this.http, texto)
  }

  async obtenerProducto(id: number): Promise<ProductoConVariantesTs> {
    return ComboAdminMapper.aProductoTs(await this.http.get<ProductoParaComboDTO>(endpoints.catalogoAdmin.producto(String(id))))
  }
}

function formulario(borrador: BorradorComboTs): FormData {
  const form = new FormData()
  form.append('combo', new Blob([JSON.stringify(ComboAdminMapper.aPeticion(borrador))], { type: 'application/json' }), 'combo.json')
  if (borrador.imagen) form.append('imagen', borrador.imagen, borrador.imagen.name)
  return form
}
