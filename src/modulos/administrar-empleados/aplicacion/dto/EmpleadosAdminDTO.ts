/** Contratos de /api/admin/empleados (snake_case). */

export interface EmpleadoAdminDTO {
  readonly id: number
  readonly nombre: string | null
  readonly apellidos: string | null
  readonly correo: string | null
  readonly telefono: string | null
  readonly activo: boolean
  readonly fecha_contratacion: string | null
  readonly ultimo_acceso: string | null
  readonly invitacion_pendiente: boolean
}

export interface InvitarEmpleadoPeticionDTO {
  readonly nombre: string
  readonly apellidos: string | null
  readonly correo: string
  readonly telefono: string | null
}
