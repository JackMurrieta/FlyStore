/**
 * Puerto: clientes del panel. Lo implementa ClientesAdminHttpService.
 */

import type {
  ClienteAdminTs, ClienteDetalleTs, CriteriosClientesTs, PaginaClientesTs, TipoClienteTs,
} from '../ClienteAdminTs'

export interface IClientesAdminService {
  /** GET /api/admin/clientes?texto&tipo&estado&pagina (20 por página) */
  buscar(criterios: CriteriosClientesTs): Promise<PaginaClientesTs>
  /** GET /api/admin/clientes/{id} */
  obtenerDetalle(id: number): Promise<ClienteDetalleTs>
  /** PATCH /api/admin/clientes/{id}/tipo */
  cambiarTipo(id: number, tipo: TipoClienteTs): Promise<ClienteAdminTs>
  /** PATCH /api/admin/clientes/{id}/estado · desactivar bloquea su inicio de sesión */
  cambiarEstado(id: number, activo: boolean): Promise<ClienteAdminTs>
}
