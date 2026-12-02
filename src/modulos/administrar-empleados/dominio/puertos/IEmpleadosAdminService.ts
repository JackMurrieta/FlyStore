/**
 * Puerto: empleados del panel (solo ADMIN). Lo implementa EmpleadosAdminHttpService.
 */

import type { EmpleadoAdminTs, InvitacionEmpleadoTs } from '../EmpleadoAdminTs'

export interface IEmpleadosAdminService {
  /** GET /api/admin/empleados */
  listar(): Promise<EmpleadoAdminTs[]>
  /** POST /api/admin/empleados · envía la invitación; 409 si el correo ya tiene cuenta */
  invitar(invitacion: InvitacionEmpleadoTs): Promise<EmpleadoAdminTs>
  /** PATCH /api/admin/empleados/{id}/estado */
  cambiarEstado(id: number, activo: boolean): Promise<EmpleadoAdminTs>
}
