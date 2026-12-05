/** Formatos del panel de combos. */

const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

export const formatearMonto = (valor: number): string => moneda.format(valor)

/** «12 dic 2026» a partir de «2026-12-12». */
export function formatearFecha(iso: string | null): string {
  if (!iso) return ''
  const [anio, mes, dia] = iso.split('-').map(Number)
  if (!anio || !mes || !dia) return iso
  return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(anio, mes - 1, dia))
}
