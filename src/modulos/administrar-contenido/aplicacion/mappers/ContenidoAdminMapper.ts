import { aProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import {
  CLAVES_TEXTO, TEXTOS_VACIOS, type BannerTs, type BorradorBannerTs, type CambiosSeccionTs, type SeccionInicioAdminTs,
  type TextosSitioTs, type UbicacionBannerTs,
} from '../../dominio/ContenidoAdminTs'
import type {
  BannerDTO, GuardarBannerPeticionDTO, GuardarSeccionInicioPeticionDTO, SeccionInicioAdminDTO, TextosSitioDTO,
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
