/**
 * Modelo de «Contenido del sitio» (Observable): carrusel, tarjetas de las líneas, tarjetas
 * promocionales, filas de productos y textos. Valida con las reglas del dominio antes de enviar; tras cada cambio deja
 * la lista igual a como la devolvió el backend.
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { IContenidoAdminService } from '../dominio/puertos/IContenidoAdminService'
import {
  ESTADO_INICIAL_CONTENIDO, type BannerTs, type BorradorBannerTs, type BorradorLineaTs, type BorradorSeccionTs,
  type EstadoContenidoAdminTs, type LineaAdminTs, type SeccionInicioAdminTs, type TextosSitioTs, type UbicacionBannerTs,
} from '../dominio/ContenidoAdminTs'
import {
  LIMITES_BANNER, moverEnOrden, sinErrores, textosCambiados, validarBanner, validarLinea, validarSeccion, validarTextos,
  type ErroresBanner, type ErroresLinea, type ErroresSeccion, type ErroresTextos,
} from '../dominio/ReglasContenido'

type Lista = 'carrusel' | 'promociones'

const LISTA: Readonly<Record<UbicacionBannerTs, Lista>> = { CARRUSEL: 'carrusel', PROMOCION: 'promociones' }

export class ContenidoAdminModel extends ModeloObservable<EstadoContenidoAdminTs> {
  private readonly service: IContenidoAdminService

  constructor(service: IContenidoAdminService) {
    super(ESTADO_INICIAL_CONTENIDO)
    this.service = service
  }

  public async cargar(): Promise<void> {
    this.actualizar({ cargando: true, error: null })
    try {
      const [carrusel, promociones, secciones, textos, lineas] = await Promise.all([
        this.service.listarBanners('CARRUSEL'),
        this.service.listarBanners('PROMOCION'),
        this.service.listarSecciones(),
        this.service.obtenerTextos(),
        this.service.listarLineas(),
      ])
      this.actualizar({ carrusel, promociones, secciones, textos, lineas, cargando: false })
    } catch (error) {
      this.actualizar({ cargando: false, error: aErrorTs(error).mensaje })
    }
  }

  // ---------- carrusel y tarjetas ----------

  public banners(ubicacion: UbicacionBannerTs): readonly BannerTs[] {
    return this.obtenerEstado()[LISTA[ubicacion]]
  }

  public puedeAgregarBanner(ubicacion: UbicacionBannerTs): boolean {
    return this.banners(ubicacion).length < LIMITES_BANNER[ubicacion].maximo
  }

  public validarBanner(ubicacion: UbicacionBannerTs, borrador: BorradorBannerTs, actual: BannerTs | null): ErroresBanner {
    return validarBanner(ubicacion, borrador, Boolean(actual?.imagenUrl))
  }

  public guardarBanner(ubicacion: UbicacionBannerTs, actual: BannerTs | null, borrador: BorradorBannerTs): Promise<boolean> {
    if (!sinErrores(this.validarBanner(ubicacion, borrador, actual))) return Promise.resolve(false)
    return this.ejecutar(async () => {
      const guardado = actual ? await this.service.editarBanner(actual.id, borrador) : await this.service.crearBanner(ubicacion, borrador)
      this.reemplazarBanner(guardado)
      return actual ? 'Cambios guardados. Ya se ven en la tienda.' : ubicacion === 'CARRUSEL' ? 'Slide agregado al final del carrusel.' : 'Tarjeta agregada.'
    })
  }

  public alternarBanner(banner: BannerTs): Promise<boolean> {
    const borrador: BorradorBannerTs = {
      titulo: banner.titulo, subtitulo: banner.subtitulo, textoBoton: banner.textoBoton, enlace: banner.enlace,
      activo: !banner.activo, imagen: null, imagenMovil: null, quitarImagenMovil: false,
    }
    return this.ejecutar(async () => {
      this.reemplazarBanner(await this.service.editarBanner(banner.id, borrador))
      return banner.activo ? 'Oculto en la tienda.' : 'Visible en la tienda.'
    })
  }

  public eliminarBanner(banner: BannerTs): Promise<boolean> {
    return this.ejecutar(async () => {
      await this.service.eliminarBanner(banner.id)
      const lista = LISTA[banner.ubicacion]
      this.establecerLista(lista, this.obtenerEstado()[lista].filter((b) => b.id !== banner.id))
      return banner.ubicacion === 'CARRUSEL' ? 'Slide eliminado.' : 'Tarjeta eliminada.'
    })
  }

  public moverBanner(banner: BannerTs, desplazamiento: -1 | 1): Promise<boolean> {
    const lista = LISTA[banner.ubicacion]
    const ids = moverEnOrden(this.obtenerEstado()[lista].map((b) => b.id), banner.id, desplazamiento)
    if (!ids) return Promise.resolve(false)
    return this.ejecutar(async () => {
      this.establecerLista(lista, await this.service.ordenarBanners(banner.ubicacion, ids))
      return 'Orden actualizado.'
    })
  }

  // ---------- tarjetas de las líneas ----------

  public validarLinea(borrador: BorradorLineaTs): ErroresLinea {
    return validarLinea(borrador)
  }

  public guardarLinea(linea: LineaAdminTs, borrador: BorradorLineaTs): Promise<boolean> {
    if (!sinErrores(this.validarLinea(borrador))) return Promise.resolve(false)
    return this.ejecutar(async () => {
      const guardada = await this.service.editarLinea(linea.id, borrador)
      this.actualizar({ lineas: this.obtenerEstado().lineas.map((l) => (l.id === guardada.id ? guardada : l)) })
      return 'Tarjeta de la línea guardada. Ya se ve en la tienda.'
    })
  }

  // ---------- filas de productos ----------

  public validarSeccion(borrador: BorradorSeccionTs): ErroresSeccion {
    return validarSeccion(borrador)
  }

  public guardarSeccion(actual: SeccionInicioAdminTs | null, borrador: BorradorSeccionTs): Promise<boolean> {
    if (!sinErrores(this.validarSeccion(borrador))) return Promise.resolve(false)
    return this.ejecutar(async () => {
      const guardada = actual ? await this.service.editarSeccion(actual.id, borrador) : await this.service.crearSeccion(borrador)
      this.reemplazarSeccion(guardada)
      return actual ? 'Fila actualizada.' : `Fila «${guardada.titulo}» agregada al final del inicio.`
    })
  }

  public alternarSeccion(seccion: SeccionInicioAdminTs): Promise<boolean> {
    return this.ejecutar(async () => {
      this.reemplazarSeccion(await this.service.editarSeccion(seccion.id, {
        titulo: seccion.titulo, subtitulo: seccion.subtitulo, activo: !seccion.activo, productos: null,
      }))
      return seccion.activo ? `«${seccion.titulo}» ya no se ve en el inicio.` : `«${seccion.titulo}» vuelve a verse en el inicio.`
    })
  }

  public eliminarSeccion(seccion: SeccionInicioAdminTs): Promise<boolean> {
    return this.ejecutar(async () => {
      await this.service.eliminarSeccion(seccion.id)
      this.actualizar({ secciones: this.obtenerEstado().secciones.filter((s) => s.id !== seccion.id) })
      return `Fila «${seccion.titulo}» eliminada. Los productos siguen en el catálogo.`
    })
  }

  public moverSeccion(seccion: SeccionInicioAdminTs, desplazamiento: -1 | 1): Promise<boolean> {
    const ids = moverEnOrden(this.obtenerEstado().secciones.map((s) => s.id), seccion.id, desplazamiento)
    if (!ids) return Promise.resolve(false)
    return this.ejecutar(async () => {
      this.actualizar({ secciones: await this.service.ordenarSecciones(ids) })
      return 'Orden actualizado.'
    })
  }

  public buscarProductos = (texto: string): Promise<ProductoReferenciaTs[]> => this.service.buscarProductos(texto)

  // ---------- textos ----------

  public validarTextos(textos: TextosSitioTs): ErroresTextos {
    return validarTextos(textos)
  }

  public guardarTextos(textos: TextosSitioTs): Promise<boolean> {
    if (!sinErrores(this.validarTextos(textos))) return Promise.resolve(false)
    const cambios = textosCambiados(this.obtenerEstado().textos, textos)
    if (Object.keys(cambios).length === 0) {
      this.actualizar({ mensaje: 'No hay cambios por guardar.', error: null })
      return Promise.resolve(true)
    }
    return this.ejecutar(async () => {
      this.actualizar({ textos: await this.service.guardarTextos(cambios) })
      return 'Textos guardados. Ya se ven en la tienda.'
    })
  }

  /** Al cerrar la sesión no quedan datos del panel en memoria. */
  public reiniciar(): void {
    this.establecer(ESTADO_INICIAL_CONTENIDO)
  }

  public limpiarAvisos(): void {
    this.actualizar({ error: null, mensaje: null })
  }

  // ---------- privados ----------

  private reemplazarBanner(banner: BannerTs): void {
    const lista = LISTA[banner.ubicacion]
    const actuales = this.obtenerEstado()[lista]
    const existe = actuales.some((b) => b.id === banner.id)
    const nuevas = existe ? actuales.map((b) => (b.id === banner.id ? banner : b)) : [...actuales, banner]
    this.establecerLista(lista, [...nuevas].sort((a, b) => a.orden - b.orden))
  }

  private establecerLista(lista: Lista, banners: readonly BannerTs[]): void {
    this.actualizar(lista === 'carrusel' ? { carrusel: banners } : { promociones: banners })
  }

  private reemplazarSeccion(seccion: SeccionInicioAdminTs): void {
    const actuales = this.obtenerEstado().secciones
    const existe = actuales.some((s) => s.id === seccion.id)
    const nuevas = existe ? actuales.map((s) => (s.id === seccion.id ? seccion : s)) : [...actuales, seccion]
    this.actualizar({ secciones: [...nuevas].sort((a, b) => a.orden - b.orden) })
  }

  private async ejecutar(accion: () => Promise<string>): Promise<boolean> {
    this.actualizar({ guardando: true, error: null, mensaje: null })
    try {
      const mensaje = await accion()
      this.actualizar({ guardando: false, mensaje })
      return true
    } catch (error) {
      this.actualizar({ guardando: false, error: aErrorTs(error).mensaje })
      return false
    }
  }
}
