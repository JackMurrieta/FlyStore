/**
 * Adaptador HTTP del contenido del sitio (panel). Los banners se guardan en multipart: parte
 * «banner» (JSON) y partes opcionales «imagen» e «imagen_movil» (fotos del slide). Las tarjetas de las
 * líneas igual: parte «linea» (JSON) y fotos opcionales.
 */

import type { HttpClient } from '@infraestructura/http/HttpClient'
import * as endpoints from '@infraestructura/http/endpoints'
import { buscarProductosReferencia } from '@infraestructura/http/productosReferencia'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { IContenidoAdminService } from '../dominio/puertos/IContenidoAdminService'
import type {
  BannerTs, BorradorBannerTs, BorradorLineaTs, BorradorSeccionTs, CambiosSeccionTs, ClaveTextoTs, LineaAdminTs,
  SeccionInicioAdminTs, TextosSitioTs, UbicacionBannerTs,
} from '../dominio/ContenidoAdminTs'
import type { BannerDTO, LineaInicioDTO, SeccionInicioAdminDTO, TextosSitioDTO } from '../aplicacion/dto/ContenidoAdminDTO'
import { ContenidoAdminMapper } from '../aplicacion/mappers/ContenidoAdminMapper'

export class ContenidoAdminHttpService implements IContenidoAdminService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async listarBanners(ubicacion: UbicacionBannerTs): Promise<BannerTs[]> {
    return (await this.http.get<BannerDTO[]>(endpoints.adminContenido.banners(ubicacion))).map(ContenidoAdminMapper.aBannerTs)
  }

  async crearBanner(ubicacion: UbicacionBannerTs, borrador: BorradorBannerTs): Promise<BannerTs> {
    return ContenidoAdminMapper.aBannerTs(await this.http.post<BannerDTO>(
      endpoints.adminContenido.banners(), formularioBanner(borrador, ubicacion)))
  }

  async editarBanner(id: number, borrador: BorradorBannerTs): Promise<BannerTs> {
    return ContenidoAdminMapper.aBannerTs(await this.http.put<BannerDTO>(
      endpoints.adminContenido.banner(id), formularioBanner(borrador, null)))
  }

  async eliminarBanner(id: number): Promise<void> {
    await this.http.delete<void>(endpoints.adminContenido.banner(id))
  }

  async ordenarBanners(ubicacion: UbicacionBannerTs, ids: readonly number[]): Promise<BannerTs[]> {
    return (await this.http.put<BannerDTO[]>(endpoints.adminContenido.ordenBanners(ubicacion), { ids }))
      .map(ContenidoAdminMapper.aBannerTs)
  }

  async listarLineas(): Promise<LineaAdminTs[]> {
    return (await this.http.get<LineaInicioDTO[]>(endpoints.adminContenido.lineas())).map(ContenidoAdminMapper.aLineaTs)
  }

  async editarLinea(idCategoria: number, borrador: BorradorLineaTs): Promise<LineaAdminTs> {
    const form = new FormData()
    form.append('linea', new Blob([JSON.stringify(ContenidoAdminMapper.aPeticionLinea(borrador))], { type: 'application/json' }), 'linea.json')
    if (borrador.imagen) form.append('imagen', borrador.imagen, borrador.imagen.name)
    if (borrador.imagenMovil) form.append('imagen_movil', borrador.imagenMovil, borrador.imagenMovil.name)
    return ContenidoAdminMapper.aLineaTs(await this.http.put<LineaInicioDTO>(endpoints.adminContenido.linea(idCategoria), form))
  }

  async listarSecciones(): Promise<SeccionInicioAdminTs[]> {
    return (await this.http.get<SeccionInicioAdminDTO[]>(endpoints.adminContenido.secciones())).map(ContenidoAdminMapper.aSeccionTs)
  }

  async crearSeccion(borrador: BorradorSeccionTs): Promise<SeccionInicioAdminTs> {
    return ContenidoAdminMapper.aSeccionTs(await this.http.post<SeccionInicioAdminDTO>(
      endpoints.adminContenido.secciones(), ContenidoAdminMapper.aPeticionSeccion(borrador)))
  }

  async editarSeccion(id: number, cambios: CambiosSeccionTs): Promise<SeccionInicioAdminTs> {
    return ContenidoAdminMapper.aSeccionTs(await this.http.put<SeccionInicioAdminDTO>(
      endpoints.adminContenido.seccion(id), ContenidoAdminMapper.aPeticionSeccion(cambios)))
  }

  async eliminarSeccion(id: number): Promise<void> {
    await this.http.delete<void>(endpoints.adminContenido.seccion(id))
  }

  async ordenarSecciones(ids: readonly number[]): Promise<SeccionInicioAdminTs[]> {
    return (await this.http.put<SeccionInicioAdminDTO[]>(endpoints.adminContenido.ordenSecciones(), { ids }))
      .map(ContenidoAdminMapper.aSeccionTs)
  }

  async obtenerTextos(): Promise<TextosSitioTs> {
    return ContenidoAdminMapper.aTextosTs(await this.http.get<TextosSitioDTO>(endpoints.adminContenido.textos()))
  }

  async guardarTextos(cambios: Partial<Record<ClaveTextoTs, string>>): Promise<TextosSitioTs> {
    return ContenidoAdminMapper.aTextosTs(await this.http.put<TextosSitioDTO>(endpoints.adminContenido.textos(), { textos: cambios }))
  }

  buscarProductos(texto: string): Promise<ProductoReferenciaTs[]> {
    return buscarProductosReferencia(this.http, texto)
  }
}

function formularioBanner(borrador: BorradorBannerTs, ubicacion: UbicacionBannerTs | null): FormData {
  const form = new FormData()
  form.append('banner', new Blob([JSON.stringify(ContenidoAdminMapper.aPeticionBanner(borrador, ubicacion))],
    { type: 'application/json' }), 'banner.json')
  if (borrador.imagen) form.append('imagen', borrador.imagen, borrador.imagen.name)
  if (borrador.imagenMovil) form.append('imagen_movil', borrador.imagenMovil, borrador.imagenMovil.name)
  return form
}
