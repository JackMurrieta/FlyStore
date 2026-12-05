/**
 * PedidoVentaMapper · Fabricación pura (GRASP)
 * Convierte los DTO del backend en los TsInterfaces que pintan las vistas, y al revés.
 * «Mapper en la misma clase, solo se usa uno» (diagrama de secuencia, mensaje 17).
 * Sin I/O, sin React y sin reloj: todo lo que depende de la hora llega por parámetro.
 */

import type { ErrorTs } from '@compartido/tipos/ErrorTs'
import type { PedidoVentaDTO } from '../dto/PedidoVentaDTO'
import type { DetallePedidoDTO, PiezaEnPedidoDTO } from '../dto/DetallePedidoDTO'
import type { DatosEntregaDTO } from '../dto/DatosEntregaDTO'
import type { DatosBancariosDTO } from '../dto/DatosBancariosDTO'
import type { MetodoPagoDTO } from '../dto/MetodoPagoDTO'
import type { CarritoTs, DescuentoCodigoTs, EsquemaPrecioTs, LineaCarritoTs, PiezaComboTs } from '../../dominio/CarritoTs'
import type { InformacionPedidoTs } from '../../dominio/InformacionPedidoTs'
import type { DatosEntregaTs } from '../../dominio/DatosEntregaTs'
import type { DatosBancariosTs } from '../../dominio/DatosBancariosTs'
import type { MetodoPagoTs } from '../../dominio/MetodoPagoTs'
import type { EstadoPedidoTs } from '../../dominio/EstadoVenta'
import { EstadoVenta } from '../../dominio/EstadoVenta'
import { TipoPago } from '../../dominio/TipoPago'
import type { TipoPrecioAplicado } from '../../dominio/TipoPrecio'
import { TIPO_PRECIO_COMBO, TIPO_PRECIO_MIXTO, TipoPrecio } from '../../dominio/TipoPrecio'
import { HORAS_LIMITE_PAGO, soloDigitos } from '../../dominio/ReglasVenta'

const ETIQUETAS_ESQUEMA: Record<TipoPrecioAplicado, string> = {
  [TipoPrecio.BASE]: 'Base',
  [TipoPrecio.EMPRENDEDOR]: 'Emprendedor',
  [TipoPrecio.MAYOREO]: 'Mayoreo',
  [TipoPrecio.DISTRIBUIDOR]: 'Distribuidor',
  [TipoPrecio.SOCIO_COMERCIAL]: 'Socio comercial',
  [TIPO_PRECIO_MIXTO]: 'Mixto',
}

const ESTADOS: Record<string, Omit<EstadoPedidoTs, 'valor'>> = {
  [EstadoVenta.PENDIENTE]: { etiqueta: 'En carrito', tono: 'neutro' },
  [EstadoVenta.APARTADO_PENDIENTE_PAGO]: { etiqueta: 'Pendiente de pago', tono: 'advertencia' },
  [EstadoVenta.PENDIENTE_COMPROBANTE]: { etiqueta: 'Pendiente de comprobante', tono: 'advertencia' },
  [EstadoVenta.PAGO_EN_REVISION]: { etiqueta: 'Pago en revisión', tono: 'info' },
  [EstadoVenta.PAGADO]: { etiqueta: 'Pagado', tono: 'exito' },
  [EstadoVenta.PREPARACION]: { etiqueta: 'En preparación', tono: 'info' },
  [EstadoVenta.ENVIADO]: { etiqueta: 'Enviado', tono: 'info' },
  [EstadoVenta.ENTREGADO]: { etiqueta: 'Entregado', tono: 'exito' },
  [EstadoVenta.CANCELADO]: { etiqueta: 'Cancelado', tono: 'error' },
  [EstadoVenta.CANCELADO_VENCIMIENTO]: { etiqueta: 'Cancelado por vencimiento', tono: 'error' },
}

const MS_POR_HORA = 60 * 60 * 1000

export class PedidoVentaMapper {
  /** Básico, mensaje 7 · Alt1 y Alt2, mensaje 7. */
  static convertirPedidoVentaDTOaCarritoTs(dto: PedidoVentaDTO): CarritoTs {
    const lineas = dto.detalles.map(PedidoVentaMapper.convertirDetalleALineaCarritoTs)
    return {
      lineas,
      totalProductos: lineas.length,
      totalPiezas: dto.totalPiezas,
      esquema: PedidoVentaMapper.convertirEsquema(dto),
      subtotalPrecioBase: dto.subtotalPrecioBase,
      ahorroPorEsquema: dto.ahorroPorTipoPrecio,
      descuentosCodigo: PedidoVentaMapper.convertirDescuentosCodigo(dto.detalles),
      total: dto.total,
      vacio: lineas.length === 0,
      combosNoDisponibles: lineas.filter((linea) => linea.combo && !linea.combo.disponible).length,
    }
  }

  /** Básico, mensaje 22. */
  static convertirPedidoVentaDTOaInformacionPedidoTs(dto: PedidoVentaDTO): InformacionPedidoTs {
    const entrega = dto.datosEntrega
    return {
      folio: dto.folio ?? dto.metodoPago?.folio ?? null,
      articulos: dto.detalles.map((detalle) => ({
        idDetalle: detalle.id,
        nombre: detalle.productoNombre,
        imagenUrl: detalle.imagenUrl,
        cantidad: detalle.cantidad,
        precioFinal: detalle.precioUnitario - detalle.descuentoUnitario,
        subtotal: detalle.subtotal,
        piezasCombo: detalle.combo
          ? detalle.combo.piezas.map((pieza) => ({
              nombre: pieza.productoNombre,
              descripcionVariante: PedidoVentaMapper.describirVariante(pieza.tipoTalla, pieza.talla, pieza.color),
              imagenUrl: pieza.imagenUrl,
              cantidad: pieza.cantidadPorCombo * detalle.cantidad,
            }))
          : null,
      })),
      totalProductos: dto.detalles.length,
      totalPiezas: dto.totalPiezas,
      etiquetaEsquema: ETIQUETAS_ESQUEMA[dto.tipoPrecioAplicado] ?? dto.tipoPrecioAplicado,
      subtotalPrecioBase: dto.subtotalPrecioBase,
      ahorroPorEsquema: dto.ahorroPorTipoPrecio,
      descuentosCodigo: PedidoVentaMapper.convertirDescuentosCodigo(dto.detalles),
      costoEnvio: dto.costoEnvio ?? 0,
      total: dto.total,
      estado: dto.estadoVenta ? PedidoVentaMapper.convertirEstado(dto.estadoVenta) : null,
      tipoPago: dto.metodoPago?.tipoPago ?? null,
      fechaHoraPedido: PedidoVentaMapper.convertirFecha(dto.fechaHoraPedido),
      fechaLimitePago: PedidoVentaMapper.convertirFecha(dto.fechaLimitePago),
      cliente: entrega?.nombreCompleto
        ? { nombre: entrega.nombreCompleto, telefono: entrega.telefono ?? '' }
        : null,
      enlaceWhatsapp: dto.enlaceWhatsapp,
    }
  }

  /** Básico, mensaje 17. */
  static convertirDatosEntregaDTOaDatosEntregaTs(dto: DatosEntregaDTO | null): DatosEntregaTs {
    return {
      nombreCompleto: dto?.nombreCompleto ?? '',
      telefono: PedidoVentaMapper.formatearTelefono(dto?.telefono ?? ''),
      ciudad: dto?.ciudad ?? '',
      estado: dto?.estado ?? '',
      direccion: dto?.direccion ?? '',
      referencias: dto?.referencias ?? '',
      guardarComoPredeterminada: dto?.guardarComoPredeterminada ?? true,
    }
  }

  /** Para registrar el pedido: recorta espacios y deja el teléfono solo con dígitos. */
  static convertirDatosEntregaTsaDatosEntregaDTO(ts: DatosEntregaTs): DatosEntregaDTO {
    const referencias = ts.referencias.trim()
    return {
      nombreCompleto: ts.nombreCompleto.trim(),
      telefono: soloDigitos(ts.telefono),
      ciudad: ts.ciudad.trim(),
      estado: ts.estado.trim(),
      direccion: ts.direccion.trim(),
      referencias: referencias === '' ? null : referencias,
      guardarComoPredeterminada: ts.guardarComoPredeterminada,
    }
  }

  /** Básico, mensaje 32. */
  static convertirDatosBancariosDTOaDatosBancariosTs(dto: DatosBancariosDTO): DatosBancariosTs {
    return {
      banco: dto.banco,
      titular: dto.titular,
      numeroCuenta: dto.numeroCuenta,
      clabe: dto.clabe,
      folio: dto.folio,
      concepto: dto.folio,
    }
  }

  /** Alt3 y Alt4, mensaje 4. La fecha límite es una estimación hasta que el backend registre el pedido. */
  static convertirMetodoPagoDTOaMetodoPagoTs(dto: MetodoPagoDTO, ahora: Date): MetodoPagoTs {
    const conComprobante = Boolean(dto.comprobanteRuta)
    const fechaLimiteEstimada = new Date(ahora.getTime() + HORAS_LIMITE_PAGO * MS_POR_HORA)
    if (dto.tipoPago === TipoPago.EFECTIVO) {
      return {
        tipoPago: dto.tipoPago,
        modalidad: 'EFECTIVO',
        etiqueta: 'Efectivo',
        comprobanteNombre: null,
        estadoInicial: PedidoVentaMapper.convertirEstado(EstadoVenta.APARTADO_PENDIENTE_PAGO),
        fechaLimiteEstimada,
      }
    }
    return {
      tipoPago: dto.tipoPago,
      modalidad: conComprobante ? 'COMPROBANTE' : 'COMPROBANTE_DESPUES',
      etiqueta: 'Transferencia bancaria',
      comprobanteNombre: conComprobante ? dto.comprobanteNombre ?? 'Comprobante' : null,
      estadoInicial: PedidoVentaMapper.convertirEstado(
        conComprobante ? EstadoVenta.PAGO_EN_REVISION : EstadoVenta.PENDIENTE_COMPROBANTE
      ),
      fechaLimiteEstimada: conComprobante ? null : fechaLimiteEstimada,
    }
  }

  static convertirEstado(valor: string): EstadoPedidoTs {
    const conocido = ESTADOS[valor]
    if (conocido) return { valor, ...conocido }
    const etiqueta = valor.charAt(0) + valor.slice(1).toLowerCase().replaceAll('_', ' ')
    return { valor, etiqueta, tono: 'neutro' }
  }

  /**
   * Convierte cualquier error (ErrorApi del HttpClient, excepción del gateway o Error) en ErrorTs.
   * Lee el tipo por forma, sin importar infraestructura.
   */
  static convertirErrorAErrorTs(error: unknown, mensajePorDefecto: string): ErrorTs {
    if (error instanceof Error && error.message) {
      const tipo = 'tipo' in error && typeof error.tipo === 'string' ? error.tipo.toLowerCase() : undefined
      const tiposConocidos: readonly NonNullable<ErrorTs['tipo']>[] = ['validacion', 'negocio', 'red', 'desconocido']
      const tipoTs = tiposConocidos.find((t) => t === tipo)
      return tipoTs ? { mensaje: error.message, tipo: tipoTs } : { mensaje: error.message }
    }
    return { mensaje: mensajePorDefecto, tipo: 'desconocido' }
  }

  /** «Talla: M · Color: Negro». */
  private static describirVariante(tipoTalla: string | null, talla: string | null, color: string | null): string {
    const partes = [`${tipoTalla || 'Talla'}: ${talla || 'Única'}`]
    if (color) partes.push(`Color: ${color}`)
    return partes.join(' · ')
  }

  private static convertirPiezaCombo(pieza: PiezaEnPedidoDTO, combos: number): PiezaComboTs {
    return {
      varianteProductoId: pieza.varianteProductoId,
      marca: pieza.marca,
      nombre: pieza.productoNombre,
      descripcionVariante: PedidoVentaMapper.describirVariante(pieza.tipoTalla, pieza.talla, pieza.color),
      imagenUrl: pieza.imagenUrl,
      cantidadPorCombo: pieza.cantidadPorCombo,
      cantidadTotal: pieza.cantidadPorCombo * combos,
    }
  }

  private static convertirDetalleALineaCarritoTs(detalle: DetallePedidoDTO): LineaCarritoTs {
    const precioFinal = detalle.precioUnitario - detalle.descuentoUnitario
    if (detalle.combo) {
      const piezasCombo = detalle.combo.piezas.map((pieza) => PedidoVentaMapper.convertirPiezaCombo(pieza, detalle.cantidad))
      const totalPiezas = piezasCombo.reduce((suma, pieza) => suma + pieza.cantidadPorCombo, 0)
      return {
        idDetalle: detalle.id,
        varianteProductoId: null,
        marca: 'Combo',
        nombre: detalle.productoNombre,
        descripcionVariante: `${totalPiezas} ${totalPiezas === 1 ? 'pieza' : 'piezas'} por combo`,
        imagenUrl: detalle.imagenUrl,
        cantidad: detalle.cantidad,
        existencia: detalle.existencia,
        tipoPrecio: TipoPrecio.BASE,
        etiquetaEsquema: 'Combo',
        precioEsquema: detalle.precioUnitario,
        precioFinal,
        subtotalSinCodigo: detalle.precioUnitario * detalle.cantidad,
        subtotal: detalle.subtotal,
        codigoDescuento: null,
        combo: { comboId: detalle.combo.comboId, disponible: detalle.combo.disponible, piezas: piezasCombo },
      }
    }
    const tipoPrecio = detalle.tipoPrecio === TIPO_PRECIO_COMBO ? TipoPrecio.BASE : detalle.tipoPrecio
    return {
      idDetalle: detalle.id,
      varianteProductoId: detalle.varianteProductoId,
      marca: detalle.marca,
      nombre: detalle.productoNombre,
      descripcionVariante: PedidoVentaMapper.describirVariante(detalle.tipoTalla, detalle.talla, detalle.color),
      imagenUrl: detalle.imagenUrl,
      cantidad: detalle.cantidad,
      existencia: detalle.existencia,
      tipoPrecio,
      etiquetaEsquema: ETIQUETAS_ESQUEMA[tipoPrecio] ?? tipoPrecio,
      precioEsquema: detalle.precioUnitario,
      precioFinal,
      subtotalSinCodigo: detalle.precioUnitario * detalle.cantidad,
      subtotal: detalle.subtotal,
      codigoDescuento: detalle.codigoDescuento
        ? {
            codigo: detalle.codigoDescuento.codigo,
            etiquetaValor: detalle.codigoDescuento.etiquetaValor,
            montoDescuento: detalle.codigoDescuento.montoDescuento,
          }
        : null,
      combo: null,
    }
  }

  private static convertirEsquema(dto: PedidoVentaDTO): EsquemaPrecioTs {
    const niveles = [...dto.nivelesPrecio].sort((a, b) => a.minPiezas - b.minPiezas)
    const indice = niveles.findIndex((nivel) => nivel.tipoPrecio === dto.tipoPrecioAplicado)
    const actual = indice >= 0 ? niveles[indice] : undefined
    const nivelSiguiente = indice >= 0 ? niveles[indice + 1] : undefined
    const rango = !actual
      ? `${dto.totalPiezas} pzas`
      : nivelSiguiente
        ? `${actual.minPiezas}–${nivelSiguiente.minPiezas - 1} pzas`
        : `${actual.minPiezas}+ pzas`
    const siguienteTipo = dto.siguienteTipoPrecio
    const minSiguiente = siguienteTipo
      ? niveles.find((nivel) => nivel.tipoPrecio === siguienteTipo)?.minPiezas ?? null
      : null
    const variosProductos = new Set(dto.detalles.map((detalle) => detalle.productoNombre)).size > 1
    return {
      tipoPrecio: dto.tipoPrecioAplicado,
      etiqueta: ETIQUETAS_ESQUEMA[dto.tipoPrecioAplicado] ?? dto.tipoPrecioAplicado,
      porProducto: dto.tipoPrecioAplicado === TIPO_PRECIO_MIXTO || variosProductos,
      rango,
      siguiente: siguienteTipo
        ? {
            etiqueta: ETIQUETAS_ESQUEMA[siguienteTipo] ?? siguienteTipo,
            minPiezas: minSiguiente,
            piezasFaltantes: Math.max(0, dto.piezasParaSiguienteNivel ?? 0),
          }
        : null,
      progreso: siguienteTipo && minSiguiente
        ? Math.min(1, Math.max(0, dto.totalPiezas / minSiguiente))
        : 1,
    }
  }

  private static convertirDescuentosCodigo(detalles: readonly DetallePedidoDTO[]): DescuentoCodigoTs[] {
    return detalles.flatMap((detalle) =>
      detalle.codigoDescuento
        ? [{
            codigo: detalle.codigoDescuento.codigo,
            producto: detalle.productoNombre,
            etiquetaValor: detalle.codigoDescuento.etiquetaValor,
            monto: detalle.codigoDescuento.montoDescuento,
          }]
        : []
    )
  }

  private static convertirFecha(valor: string | null): Date | null {
    if (!valor) return null
    const fecha = new Date(valor)
    return Number.isNaN(fecha.getTime()) ? null : fecha
  }

  /** 6441234567 → «644 123 4567» */
  private static formatearTelefono(valor: string): string {
    const digitos = soloDigitos(valor)
    return digitos.length === 10 ? `${digitos.slice(0, 3)} ${digitos.slice(3, 6)} ${digitos.slice(6)}` : valor
  }
}
