/**
 * Adaptador HTTP de los códigos de descuento del panel.
 */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import { buscarProductosReferencia } from '@infraestructura/http/productosReferencia'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { ICodigosDescuentoService } from '../dominio/puertos/ICodigosDescuentoService'
import type { BorradorCodigoTs, CodigoDescuentoTs } from '../dominio/CodigoDescuentoTs'
import type { CodigoDescuentoAdminDTO } from '../aplicacion/dto/CodigoDescuentoDTO'
import { CodigoDescuentoMapper } from '../aplicacion/mappers/CodigoDescuentoMapper'

export class CodigosDescuentoHttpService implements ICodigosDescuentoService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async listar(): Promise<CodigoDescuentoTs[]> {
    const codigos = await this.http.get<CodigoDescuentoAdminDTO[]>(endpoints.adminCodigosDescuento.lista())
    return codigos.map(CodigoDescuentoMapper.aCodigoTs)
  }

  async crear(borrador: BorradorCodigoTs): Promise<CodigoDescuentoTs> {
    return CodigoDescuentoMapper.aCodigoTs(await this.http.post<CodigoDescuentoAdminDTO>(
      endpoints.adminCodigosDescuento.lista(), CodigoDescuentoMapper.aPeticion(borrador)))
  }

  async editar(id: number, borrador: BorradorCodigoTs): Promise<CodigoDescuentoTs> {
    return CodigoDescuentoMapper.aCodigoTs(await this.http.put<CodigoDescuentoAdminDTO>(
      endpoints.adminCodigosDescuento.codigo(id), CodigoDescuentoMapper.aPeticion(borrador)))
  }

  async cambiarEstado(id: number, activo: boolean): Promise<CodigoDescuentoTs> {
    return CodigoDescuentoMapper.aCodigoTs(await this.http.patch<CodigoDescuentoAdminDTO>(
      endpoints.adminCodigosDescuento.estado(id), { activo }))
  }

  buscarProductos(texto: string): Promise<ProductoReferenciaTs[]> {
    return buscarProductosReferencia(this.http, texto)
  }
}
