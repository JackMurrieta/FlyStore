import type { TonoInsignia } from '@compartido/ui'
import type { VigenciaCodigoTs } from '../dominio/CodigoDescuentoTs'

const MONEDA = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const FECHA = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })

export function formatearMonto(monto: number): string {
  return MONEDA.format(monto)
}

/** AAAA-MM-DD → «1 dic 2026» (sin correr la fecha por la zona horaria). */
export function formatearDia(fecha: string | null): string {
  if (!fecha) return '—'
  const [anio, mes, dia] = fecha.split('-').map(Number)
  return anio && mes && dia ? FECHA.format(new Date(anio, mes - 1, dia)) : fecha
}

export const TONO_VIGENCIA: Readonly<Record<VigenciaCodigoTs, TonoInsignia>> = {
  VIGENTE: 'exito',
  PROGRAMADO: 'info',
  VENCIDO: 'neutro',
  AGOTADO: 'advertencia',
  INACTIVO: 'neutro',
}
