/**
 * Puerto: combos del panel. Lo implementa CombosAdminHttpService. Habla en tipos Ts; lanza ErrorApi.
 */

import type { BajaComboTs, BorradorComboTs, ComboAdminTs, ProductoConVariantesTs } from '../ComboAdminTs'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'

export interface ICombosAdminService {
  /** GET /api/admin/combos */
  listar(): Promise<ComboAdminTs[]>
  /** POST /api/admin/combos (multipart «combo» + «imagen») */
  crear(borrador: BorradorComboTs): Promise<ComboAdminTs>
  /** PUT /api/admin/combos/{id} (multipart) */
  editar(id: number, borrador: BorradorComboTs): Promise<ComboAdminTs>
  /** DELETE /api/admin/combos/{id} · lo borra o, si tiene pedidos registrados, lo desactiva */
  darDeBaja(id: number): Promise<BajaComboTs>
  /** Búsqueda de productos por clave o nombre (la misma del catálogo del panel). */
  buscarProductos(texto: string): Promise<ProductoReferenciaTs[]>
  /** Producto con sus variantes (color, talla y existencia) para elegir la pieza. */
  obtenerProducto(id: number): Promise<ProductoConVariantesTs>
}
