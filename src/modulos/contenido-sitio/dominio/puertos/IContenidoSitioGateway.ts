/**
 * Puerto: contenido público del sitio. Lo implementa ContenidoSitioHttpGateway.
 */

import type { TextosTiendaTs } from '@compartido/contenido/TextosTiendaTs'
import type { ContenidoInicioTs } from '../ContenidoSitioTs'

export interface IContenidoSitioGateway {
  /** GET /api/contenido/inicio (con sesión de cliente, las filas traen su precio) */
  obtenerInicio(): Promise<ContenidoInicioTs>
  /** GET /api/contenido/sitio */
  obtenerTextos(): Promise<TextosTiendaTs>
}
