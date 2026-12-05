import type { ComboPendienteTs } from '../ComboTiendaTs'

/** Guarda el «Agregar al carrito» de un combo mientras la persona inicia sesión o confirma su cuenta. */
export interface IComboPendiente {
  guardar(pendiente: ComboPendienteTs): void
  obtener(): ComboPendienteTs | null
  limpiar(): void
}
