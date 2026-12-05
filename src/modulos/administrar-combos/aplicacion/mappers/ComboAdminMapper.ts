import type {
  BajaComboTs, BorradorComboTs, ComboAdminTs, PiezaComboAdminTs, ProductoConVariantesTs, VigenciaCombo,
} from '../../dominio/ComboAdminTs'
import { describirVariante, leerPrecio, limpiarNombre } from '../../dominio/ReglasCombo'
import type { BajaComboDTO, ComboAdminDTO, GuardarComboPeticionDTO, PiezaComboAdminDTO, ProductoParaComboDTO } from '../dto/ComboAdminDTO'

const VIGENCIAS: readonly VigenciaCombo[] = ['VIGENTE', 'PROGRAMADO', 'VENCIDO']

export const ComboAdminMapper = {
  aPiezaTs(dto: PiezaComboAdminDTO): PiezaComboAdminTs {
    return {
      varianteProductoId: dto.variante_producto_id, idProducto: dto.id_producto, clave: dto.clave, producto: dto.producto,
      marca: dto.marca, descripcion: describirVariante(dto.color, dto.talla), imagenUrl: dto.imagen_url,
      cantidad: dto.cantidad, existencia: dto.existencia ?? 0, enVenta: dto.en_venta, precioBase: Number(dto.precio_base ?? 0),
    }
  },

  aComboTs(dto: ComboAdminDTO): ComboAdminTs {
    const vigencia = VIGENCIAS.find((v) => v === dto.vigencia) ?? 'VIGENTE'
    return {
      id: dto.id, nombre: dto.nombre ?? '', descripcion: dto.descripcion || null, precio: Number(dto.precio),
      precioRegular: Number(dto.precio_regular ?? 0), imagenUrl: dto.imagen_url, activo: dto.activo,
      fechaInicio: dto.fecha_inicio, fechaFin: dto.fecha_fin, vigencia, pedidos: dto.pedidos ?? 0, enVenta: dto.en_venta,
      piezas: (dto.piezas ?? []).map(ComboAdminMapper.aPiezaTs),
    }
  },

  aBajaTs(dto: BajaComboDTO): BajaComboTs {
    return { eliminado: dto.eliminado, mensaje: dto.mensaje, combo: dto.combo ? ComboAdminMapper.aComboTs(dto.combo) : null }
  },

  aPeticion(borrador: BorradorComboTs): GuardarComboPeticionDTO {
    const descripcion = borrador.descripcion.trim()
    return {
      nombre: limpiarNombre(borrador.nombre),
      descripcion: descripcion || null,
      precio: leerPrecio(borrador.precio),
      fecha_inicio: borrador.fechaInicio || null,
      fecha_fin: borrador.fechaFin || null,
      activo: borrador.activo,
      quitar_imagen: borrador.quitarImagen && !borrador.imagen,
      piezas: borrador.piezas.map((p) => ({ variante_producto_id: p.varianteProductoId, cantidad: p.cantidad })),
    }
  },

  /** Producto del catálogo con sus variantes; el precio de referencia es el BASE de menor mínimo. */
  aProductoTs(dto: ProductoParaComboDTO): ProductoConVariantesTs {
    const base = [...(dto.preciosProducto ?? [])].filter((p) => p.tipoPrecio === 'BASE').sort((a, b) => a.minPiezas - b.minPiezas)[0]
    const fotos = [...(dto.imagenes ?? [])].sort((a, b) => (a.orden ?? 99) - (b.orden ?? 99))
    return {
      id: Number(dto.idProducto), clave: dto.clave ?? '', nombre: dto.nombre ?? '', marca: dto.marca ?? null,
      estado: dto.estado ?? null, imagenUrl: fotos[0]?.url ?? null, precioBase: Number(base?.precio ?? 0),
      variantes: (dto.variantes ?? []).map((v) => ({
        id: Number(v.idVariante), color: v.color ?? null, talla: v.talla ?? null, existencia: v.stock ?? 0,
        imagenUrl: fotos.find((f) => v.idColor !== null && f.idColor === v.idColor)?.url ?? null,
      })).filter((v) => Number.isFinite(v.id)),
    }
  },
} as const
