/**
 * Códigos de descuento · Un código resta un monto fijo a cada pieza de los productos ligados.
 * Su uso se cuenta una vez por pedido registrado. Los códigos no se borran: se desactivan.
 */

import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'

export type VigenciaCodigoTs = 'VIGENTE' | 'PROGRAMADO' | 'VENCIDO' | 'AGOTADO' | 'INACTIVO'

export const ETIQUETA_VIGENCIA: Readonly<Record<VigenciaCodigoTs, string>> = {
  VIGENTE: 'Vigente',
  PROGRAMADO: 'Programado',
  VENCIDO: 'Vencido',
  AGOTADO: 'Agotado',
  INACTIVO: 'Desactivado',
}

export interface CodigoDescuentoTs {
  readonly id: number
  readonly codigo: string
  readonly montoPorPieza: number
  /** AAAA-MM-DD; null = desde siempre */
  readonly fechaInicio: string | null
  /** AAAA-MM-DD; null = sin vencimiento */
  readonly fechaFin: string | null
  /** null = sin límite */
  readonly limiteUsos: number | null
  readonly usos: number
  readonly activo: boolean
  readonly fechaCreacion: string | null
  readonly vigencia: VigenciaCodigoTs
  readonly productos: readonly ProductoReferenciaTs[]
}

/** Lo que se captura en el formulario (texto tal como lo escribe el personal). */
export interface BorradorCodigoTs {
  readonly codigo: string
  readonly monto: string
  readonly fechaInicio: string
  readonly fechaFin: string
  readonly limiteUsos: string
  readonly activo: boolean
  readonly productos: readonly ProductoReferenciaTs[]
}

export const BORRADOR_VACIO: BorradorCodigoTs = {
  codigo: '', monto: '', fechaInicio: '', fechaFin: '', limiteUsos: '', activo: true, productos: [],
}

export type FiltroVigenciaTs = 'TODOS' | VigenciaCodigoTs

export interface EstadoCodigosTs {
  readonly codigos: readonly CodigoDescuentoTs[]
  readonly cargando: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly mensaje: string | null
}

export const ESTADO_INICIAL_CODIGOS: EstadoCodigosTs = {
  codigos: [], cargando: false, guardando: false, error: null, mensaje: null,
}
