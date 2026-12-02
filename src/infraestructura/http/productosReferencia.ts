/**
 * Búsqueda de productos para elegirlos en el panel (códigos de descuento y filas del inicio).
 * Usa la búsqueda paginada del catálogo administrativo (CU-03): GET /api/admin/productos/buscar.
 * La comparten los adaptadores HTTP de administrar-descuentos y administrar-contenido.
 */

import type { HttpClient } from './HttpClient'
import * as endpoints from './endpoints'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'

/** Lo que devuelve el backend por producto (ProductoCatalogoDTO, solo los campos que se usan). */
interface ProductoBuscadoDTO {
  readonly idProducto: string
  readonly clave: string | null
  readonly nombre: string | null
  readonly img: string | null
  readonly estado: string | null
}

interface PaginaProductosBuscadosDTO {
  readonly productos: readonly ProductoBuscadoDTO[]
}

export const RESULTADOS_BUSQUEDA_PRODUCTOS = 8

export async function buscarProductosReferencia(http: HttpClient, texto: string): Promise<ProductoReferenciaTs[]> {
  const respuesta = await http.get<PaginaProductosBuscadosDTO>(
    endpoints.catalogoAdmin.buscarPagina(texto, RESULTADOS_BUSQUEDA_PRODUCTOS))
  return (respuesta.productos ?? []).map((p) => ({
    id: Number(p.idProducto),
    clave: p.clave ?? '',
    nombre: p.nombre ?? '',
    estado: p.estado ?? null,
    imagenUrl: p.img ?? null,
  })).filter((p) => Number.isFinite(p.id))
}
