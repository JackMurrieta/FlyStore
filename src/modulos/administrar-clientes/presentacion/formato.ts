const MONEDA = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const FECHA = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })

export function formatearMoneda(valor: number): string {
  return MONEDA.format(valor)
}

/** AAAA-MM-DD o Date → «1 dic 2026». */
export function formatearFecha(fecha: string | Date | null): string {
  if (!fecha) return '—'
  if (fecha instanceof Date) return FECHA.format(fecha)
  const [anio, mes, dia] = fecha.slice(0, 10).split('-').map(Number)
  return anio && mes && dia ? FECHA.format(new Date(anio, mes - 1, dia)) : fecha
}
