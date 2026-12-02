/**
 * Administrar empleados (solo el administrador). El alta es por invitación: el empleado recibe un
 * correo para crear su contraseña. La baja desactiva la cuenta y bloquea su inicio de sesión;
 * se puede reactivar. Las cuentas de administrador no se manejan aquí.
 */

export interface EmpleadoAdminTs {
  readonly id: number
  readonly nombreCompleto: string
  readonly correo: string
  readonly telefono: string | null
  readonly activo: boolean
  /** AAAA-MM-DD */
  readonly fechaContratacion: string | null
  readonly ultimoAcceso: Date | null
  /** Aún no abre el correo de invitación ni crea su contraseña. */
  readonly invitacionPendiente: boolean
}

export interface InvitacionEmpleadoTs {
  readonly nombre: string
  readonly apellidos: string
  readonly correo: string
  readonly telefono: string
}

export const INVITACION_VACIA: InvitacionEmpleadoTs = { nombre: '', apellidos: '', correo: '', telefono: '' }

export interface EstadoEmpleadosAdminTs {
  readonly empleados: readonly EmpleadoAdminTs[]
  readonly cargando: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly mensaje: string | null
}

export const ESTADO_INICIAL_EMPLEADOS: EstadoEmpleadosAdminTs = {
  empleados: [], cargando: false, guardando: false, error: null, mensaje: null,
}
