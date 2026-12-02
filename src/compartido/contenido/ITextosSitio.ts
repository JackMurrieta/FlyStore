/**
 * Puerto de los textos del sitio que lee el layout (pie de página). Lo implementa el módulo
 * contenido-sitio; el layout solo lo lee, sin conocer el módulo (igual que el contador del carrito).
 */

import type { TextosTiendaTs } from './TextosTiendaTs'

export interface ITextosSitio {
  /** Patrón Observador (useSyncExternalStore). */
  suscribir(oyente: () => void): () => void
  /** Textos del backend; null mientras no se conocen o si no se pudieron cargar. */
  obtenerTextos(): TextosTiendaTs | null
  /** Pide los textos al backend si aún no se conocen. */
  cargarTextos(): void
}
