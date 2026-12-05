import type { ComboTiendaTs } from '../ComboTiendaTs'

/**
 * Puerto: combos a la venta (sin sesión). Lo implementa CombosTiendaHttpService.
 * Lanza ErrorApi ante 4xx/5xx; 404 si el combo no existe o ya no está a la venta.
 */
export interface ICombosTiendaService {
  /** GET /api/contenido/combos */
  listar(): Promise<ComboTiendaTs[]>
  /** GET /api/contenido/combos/{id} */
  obtener(id: number): Promise<ComboTiendaTs>
}
