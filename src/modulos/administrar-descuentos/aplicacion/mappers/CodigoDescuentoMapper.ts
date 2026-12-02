import { aProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { BorradorCodigoTs, CodigoDescuentoTs, VigenciaCodigoTs } from '../../dominio/CodigoDescuentoTs'
import { ETIQUETA_VIGENCIA } from '../../dominio/CodigoDescuentoTs'
import { normalizarCodigo } from '../../dominio/ReglasCodigo'
import type { CodigoDescuentoAdminDTO, GuardarCodigoDescuentoPeticionDTO } from '../dto/CodigoDescuentoDTO'

export const CodigoDescuentoMapper = {
  aCodigoTs(dto: CodigoDescuentoAdminDTO): CodigoDescuentoTs {
    const vigencia = (dto.vigencia in ETIQUETA_VIGENCIA ? dto.vigencia : 'INACTIVO') as VigenciaCodigoTs
    return {
      id: dto.id,
      codigo: dto.codigo,
      montoPorPieza: Number(dto.monto_por_pieza),
      fechaInicio: dto.fecha_inicio ?? null,
      fechaFin: dto.fecha_fin ?? null,
      limiteUsos: dto.limite_usos ?? null,
      usos: dto.usos_actuales ?? 0,
      activo: dto.activo,
      fechaCreacion: dto.fecha_creacion ?? null,
      vigencia,
      productos: (dto.productos ?? []).map(aProductoReferenciaTs),
    }
  },

  aPeticion(borrador: BorradorCodigoTs): GuardarCodigoDescuentoPeticionDTO {
    return {
      codigo: normalizarCodigo(borrador.codigo),
      monto_por_pieza: Number(borrador.monto.trim().replace(',', '.')),
      fecha_inicio: borrador.fechaInicio || null,
      fecha_fin: borrador.fechaFin || null,
      limite_usos: borrador.limiteUsos.trim() ? Number(borrador.limiteUsos) : null,
      activo: borrador.activo,
      productos: borrador.productos.map((p) => p.id),
    }
  },
} as const
