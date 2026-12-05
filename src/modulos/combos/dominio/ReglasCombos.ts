/** Reglas de la compra de combos en la tienda. */

/** Tope de combos por agregado: lo que alcanza con el stock (mínimo 1 para poder escribir). */
export function limitarCombos(cantidad: number, disponibles: number): number {
  const tope = Math.max(1, disponibles)
  if (!Number.isFinite(cantidad)) return 1
  return Math.min(tope, Math.max(1, Math.trunc(cantidad)))
}

/** Porcentaje de ahorro redondeado (0 si no hay ahorro). */
export function porcentajeAhorro(precio: number, precioRegular: number): number {
  if (precioRegular <= 0 || precio >= precioRegular) return 0
  return Math.round(((precioRegular - precio) / precioRegular) * 100)
}
