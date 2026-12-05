/**
 * Puerto: contenido del sitio para el panel. Lo implementa ContenidoAdminHttpService.
 */

import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type {
  BannerTs, BorradorBannerTs, BorradorLineaTs, BorradorSeccionTs, CambiosSeccionTs, ClaveTextoTs, LineaAdminTs, SeccionInicioAdminTs,
  TextosSitioTs, UbicacionBannerTs,
} from '../ContenidoAdminTs'

export interface IContenidoAdminService {
  listarBanners(ubicacion: UbicacionBannerTs): Promise<BannerTs[]>
  crearBanner(ubicacion: UbicacionBannerTs, borrador: BorradorBannerTs): Promise<BannerTs>
  editarBanner(id: number, borrador: BorradorBannerTs): Promise<BannerTs>
  eliminarBanner(id: number): Promise<void>
  ordenarBanners(ubicacion: UbicacionBannerTs, ids: readonly number[]): Promise<BannerTs[]>

  listarLineas(): Promise<LineaAdminTs[]>
  editarLinea(idCategoria: number, borrador: BorradorLineaTs): Promise<LineaAdminTs>

  listarSecciones(): Promise<SeccionInicioAdminTs[]>
  crearSeccion(borrador: BorradorSeccionTs): Promise<SeccionInicioAdminTs>
  editarSeccion(id: number, cambios: CambiosSeccionTs): Promise<SeccionInicioAdminTs>
  eliminarSeccion(id: number): Promise<void>
  ordenarSecciones(ids: readonly number[]): Promise<SeccionInicioAdminTs[]>

  obtenerTextos(): Promise<TextosSitioTs>
  guardarTextos(cambios: Partial<Record<ClaveTextoTs, string>>): Promise<TextosSitioTs>

  buscarProductos(texto: string): Promise<ProductoReferenciaTs[]>
}
