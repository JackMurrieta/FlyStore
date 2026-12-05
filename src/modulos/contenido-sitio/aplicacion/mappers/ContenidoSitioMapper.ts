/**
 * DTO públicos de /api/contenido → tipos del inicio. Las tarjetas de producto usan el mismo mapeo
 * que el catálogo (CU-01), así se ven igual en el inicio y en las líneas.
 */

import type { TextosTiendaTs } from '@compartido/contenido/TextosTiendaTs'
import { CatalogoMapper } from '@modulos/consultar-catalogo/aplicacion/mappers/CatalogoMapper'
import type { ContenidoInicioTs, FilaProductosTs, LineaInicioTs, PromocionTs, SlideTs } from '../../dominio/ContenidoSitioTs'
import type { BannerPublicoDTO, ContenidoInicioDTO, LineaInicioDTO, SeccionProductosDTO } from '../dto/ContenidoSitioDTO'

const texto = (valor: string | null | undefined): string => valor?.trim() ?? ''

export const ContenidoSitioMapper = {
  aTextosTs(textos: Readonly<Record<string, string>> | null | undefined): TextosTiendaTs {
    const de = (clave: string) => texto(textos?.[clave])
    return {
      lineasTitulo: de('inicio.lineas.titulo'),
      lineasSubtitulo: de('inicio.lineas.subtitulo'),
      descripcion: de('tienda.descripcion'),
      correo: de('contacto.correo'),
      whatsapp: de('contacto.whatsapp'),
      ciudad: de('contacto.ciudad'),
    }
  },

  /** Slides sin foto no se pueden mostrar: se descartan. */
  aSlides(banners: readonly BannerPublicoDTO[] | null | undefined): SlideTs[] {
    return (banners ?? []).filter((b) => b.imagen_url).map((b) => ({
      id: b.id, titulo: texto(b.titulo), subtitulo: texto(b.subtitulo), textoBoton: texto(b.texto_boton),
      enlace: texto(b.enlace), imagenUrl: b.imagen_url!, imagenMovilUrl: texto(b.imagen_movil_url),
    }))
  },

  aLineas(lineas: readonly LineaInicioDTO[] | null | undefined): LineaInicioTs[] {
    return (lineas ?? []).map((l) => ({
      clave: texto(l.clave).toLowerCase(), titulo: texto(l.titulo), descripcion: texto(l.descripcion),
      imagenUrl: texto(l.imagen_url), imagenMovilUrl: texto(l.imagen_movil_url),
    }))
  },

  aPromociones(banners: readonly BannerPublicoDTO[] | null | undefined): PromocionTs[] {
    return (banners ?? []).filter((b) => texto(b.titulo)).map((b) => ({
      id: b.id, titulo: texto(b.titulo), descripcion: texto(b.subtitulo), enlace: texto(b.enlace),
    }))
  },

  aFila(dto: SeccionProductosDTO): FilaProductosTs {
    return { id: dto.id, titulo: texto(dto.titulo), subtitulo: texto(dto.subtitulo), productos: (dto.productos ?? []).map(CatalogoMapper.aProductoTarjetaTs) }
  },

  aInicioTs(dto: ContenidoInicioDTO): ContenidoInicioTs {
    return {
      carrusel: ContenidoSitioMapper.aSlides(dto.carrusel),
      promociones: ContenidoSitioMapper.aPromociones(dto.promociones),
      filas: (dto.secciones ?? []).map(ContenidoSitioMapper.aFila).filter((f) => f.productos.length > 0),
      textos: ContenidoSitioMapper.aTextosTs(dto.textos),
      lineas: ContenidoSitioMapper.aLineas(dto.lineas),
    }
  },
} as const
