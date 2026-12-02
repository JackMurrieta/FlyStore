/** Contratos de /api/admin/codigos-descuento (snake_case). */

import type { ProductoReferenciaDTO } from '@compartido/contratos/ProductoReferenciaDTO'

export interface CodigoDescuentoAdminDTO {
  readonly id: number
  readonly codigo: string
  readonly monto_por_pieza: number
  readonly fecha_inicio: string | null
  readonly fecha_fin: string | null
  readonly limite_usos: number | null
  readonly usos_actuales: number
  readonly activo: boolean
  readonly fecha_creacion: string | null
  readonly vigencia: string
  readonly productos: readonly ProductoReferenciaDTO[]
}

export interface GuardarCodigoDescuentoPeticionDTO {
  readonly codigo: string
  readonly monto_por_pieza: number
  readonly fecha_inicio: string | null
  readonly fecha_fin: string | null
  readonly limite_usos: number | null
  readonly activo: boolean
  readonly productos: readonly number[]
}
