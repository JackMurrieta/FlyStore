import { aProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import {
  CLAVES_TEXTO, TEXTOS_VACIOS, type BannerTs, type BorradorBannerTs, type BorradorLineaTs, type CambiosSeccionTs,
  type LineaAdminTs, type SeccionInicioAdminTs, type TextosSitioTs, type UbicacionBannerTs,
} from '../../dominio/ContenidoAdminTs'
import type {
  BannerDTO, GuardarBannerPeticionDTO, GuardarLineaPeticionDTO, GuardarSeccionInicioPeticionDTO, LineaInicioDTO,
  SeccionInicioAdminDTO, TextosSitioDTO,
} from '../dto/ContenidoAdminDTO'

const vacioANulo = (texto: string): string | null => texto.trim() || null

export const ContenidoAdminMapper = {
  aBannerTs(dto: BannerDTO): BannerTs {
    return {
      id: dto.id,
      ubicacion: dto.ubicacion === 'PROMOCION' ? 'PROMOCION' : 'CARRUSEL',
      titulo: dto.titulo ?? '',
      subtitulo: dto.subtitulo ?? '',
      textoBoton: dto.texto_boton ?? '',
      enlace: dto.enlace ?? '',
      imagenUrl: dto.imagen_url || null,
      imagenMovilUrl: dto.imagen_movil_url || null,
      orden: dto.orden,
      activo: dto.activo !== false,
    }
  },

  aPeticionBanner(borrador: BorradorBannerTs, ubicacion: UbicacionBannerTs | null): GuardarBannerPeticionDTO {
    return {
      ubicacion,
      titulo: vacioANulo(borrador.titulo),
      subtitulo: vacioANulo(borrador.subtitulo),
      texto_boton: vacioANulo(borrador.textoBoton),
      enlace: vacioANulo(borrador.enlace),
      activo: borrador.activo,
      quitar_imagen_movil: borrador.quitarImagenMovil && !borrador.imagenMovil,
    }
  },

  aLineaTs(dto: LineaInicioDTO): LineaAdminTs {
    return {
      id: dto.id, clave: (dto.clave ?? '').trim().toLowerCase(), nombre: dto.nombre ?? '',
      titulo: dto.titulo ?? '', descripcion: dto.descripcion ?? '',
      imagenUrl: dto.imagen_url || null, imagenMovilUrl: dto.imagen_movil_url || null,
    }
  },

  aPeticionLinea(borrador: BorradorLineaTs): GuardarLineaPeticionDTO {
    return {
      titulo: borrador.titulo.trim(), descripcion: borrador.descripcion.trim(),
      quitar_imagen: borrador.quitarImagen && !borrador.imagen,
      quitar_imagen_movil: borrador.quitarImagenMovil && !borrador.imagenMovil,
    }
  },

  aSeccionTs(dto: SeccionInicioAdminDTO): SeccionInicioAdminTs {
    return {
      id: dto.id, titulo: dto.titulo, subtitulo: dto.subtitulo ?? '', orden: dto.orden, activo: dto.activo !== false,
      productos: (dto.productos ?? []).map(aProductoReferenciaTs),
    }
  },

  aPeticionSeccion(cambios: CambiosSeccionTs): GuardarSeccionInicioPeticionDTO {
    return {
      titulo: cambios.titulo.trim(),
      subtitulo: vacioANulo(cambios.subtitulo),
      activo: cambios.activo,
      productos: cambios.productos ? cambios.productos.map((p) => p.id) : null,
    }
  },

  aTextosTs(dto: TextosSitioDTO): TextosSitioTs {
    const textos: Record<string, string> = { ...TEXTOS_VACIOS }
    for (const clave of CLAVES_TEXTO) textos[clave] = dto.textos?.[clave] ?? ''
    return textos as TextosSitioTs
  },
} as const
