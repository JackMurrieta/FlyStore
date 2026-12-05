import type { ComboTiendaTs, PiezaComboTiendaTs } from '../../dominio/ComboTiendaTs'
import type { ComboTiendaDTO, PiezaComboDTO } from '../dto/ComboTiendaDTO'

/** Talla única: no se muestra en la descripción de la pieza. */
const SIN_TALLA = 'Única'

export const ComboTiendaMapper = {
  aPiezaTs(dto: PiezaComboDTO): PiezaComboTiendaTs {
    const partes: string[] = []
    if (dto.color) partes.push(`Color: ${dto.color}`)
    if (dto.talla && dto.talla !== SIN_TALLA) partes.push(`${dto.tipo_talla || 'Talla'}: ${dto.talla}`)
    return {
      varianteProductoId: dto.variante_producto_id, idProducto: dto.id_producto, producto: dto.producto,
      marca: dto.marca, color: dto.color, descripcion: partes.join(' · '), imagenUrl: dto.imagen_url,
      cantidad: dto.cantidad, precioBase: Number(dto.precio_base ?? 0),
    }
  },

  aComboTs(dto: ComboTiendaDTO): ComboTiendaTs {
    const piezas = (dto.piezas ?? []).map(ComboTiendaMapper.aPiezaTs)
    return {
      id: dto.id, nombre: dto.nombre, descripcion: dto.descripcion || null,
      precio: Number(dto.precio), precioRegular: Number(dto.precio_regular ?? 0), ahorro: Number(dto.ahorro ?? 0),
      imagenUrl: dto.imagen_url ?? piezas.find((p) => p.imagenUrl)?.imagenUrl ?? null,
      disponibles: Math.max(0, dto.disponibles ?? 0), piezas,
      totalPiezas: piezas.reduce((suma, pieza) => suma + pieza.cantidad, 0),
    }
  },
} as const
