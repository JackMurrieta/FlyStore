/** Rutas de los combos en la tienda. */
export const rutasCombos = {
  lista: () => '/combos',
  /** {@code agregarPendiente}: volvió de iniciar sesión y hay que agregar lo que quedó pendiente. */
  combo: (id: number, agregarPendiente = false) => `/combos/${id}${agregarPendiente ? '?agregar=1' : ''}`,
} as const
