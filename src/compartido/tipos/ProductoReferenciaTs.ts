/**
 * Producto elegido en el panel (productos de un código de descuento, filas del inicio).
 * Lo devuelve el backend como ProductoReferenciaDTO y lo arma también la búsqueda de productos.
 */
import type { ProductoReferenciaDTO } from '@compartido/contratos/ProductoReferenciaDTO'

export interface ProductoReferenciaTs {
  readonly id: number
  readonly clave: string
  readonly nombre: string
  /** PUBLICADO, STOCK_BAJO, BORRADOR, INACTIVO… (null si no se conoce) */
  readonly estado: string | null
  readonly imagenUrl: string | null
}

/** Estados con los que el producto puede verse en la tienda (si además tiene existencia). */
export function seVeEnTienda(producto: ProductoReferenciaTs): boolean {
  return producto.estado === 'PUBLICADO' || producto.estado === 'STOCK_BAJO'
}

export const ETIQUETA_ESTADO_PRODUCTO: Readonly<Record<string, string>> = {
  PUBLICADO: 'Publicado',
  STOCK_BAJO: 'Stock bajo',
  BORRADOR: 'Borrador',
  INACTIVO: 'Inactivo',
}

export function aProductoReferenciaTs(dto: ProductoReferenciaDTO): ProductoReferenciaTs {
  return { id: dto.id, clave: dto.clave ?? '', nombre: dto.nombre ?? '', estado: dto.estado ?? null, imagenUrl: dto.imagen_url ?? null }
}
