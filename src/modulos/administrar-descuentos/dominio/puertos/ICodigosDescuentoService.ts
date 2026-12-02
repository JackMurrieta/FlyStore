/**
 * Puerto: códigos de descuento del panel. Lo implementa CodigosDescuentoHttpService.
 */

import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { BorradorCodigoTs, CodigoDescuentoTs } from '../CodigoDescuentoTs'

export interface ICodigosDescuentoService {
  /** GET /api/admin/codigos-descuento */
  listar(): Promise<CodigoDescuentoTs[]>
  /** POST · 409 si el código ya existe */
  crear(borrador: BorradorCodigoTs): Promise<CodigoDescuentoTs>
  /** PUT /{id} */
  editar(id: number, borrador: BorradorCodigoTs): Promise<CodigoDescuentoTs>
  /** PATCH /{id}/estado */
  cambiarEstado(id: number, activo: boolean): Promise<CodigoDescuentoTs>
  /** Búsqueda de productos para ligarlos al código */
  buscarProductos(texto: string): Promise<ProductoReferenciaTs[]>
}
