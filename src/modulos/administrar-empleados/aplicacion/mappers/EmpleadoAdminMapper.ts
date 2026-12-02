import type { EmpleadoAdminTs, InvitacionEmpleadoTs } from '../../dominio/EmpleadoAdminTs'
import type { EmpleadoAdminDTO, InvitarEmpleadoPeticionDTO } from '../dto/EmpleadosAdminDTO'

export const EmpleadoAdminMapper = {
  aEmpleadoTs(dto: EmpleadoAdminDTO): EmpleadoAdminTs {
    const acceso = dto.ultimo_acceso ? new Date(dto.ultimo_acceso) : null
    return {
      id: dto.id,
      nombreCompleto: [dto.nombre?.trim(), dto.apellidos?.trim()].filter(Boolean).join(' ') || 'Sin nombre',
      correo: dto.correo ?? '',
      telefono: dto.telefono || null,
      activo: dto.activo !== false,
      fechaContratacion: dto.fecha_contratacion ?? null,
      ultimoAcceso: acceso && !Number.isNaN(acceso.getTime()) ? acceso : null,
      invitacionPendiente: dto.invitacion_pendiente === true,
    }
  },

  aPeticion(invitacion: InvitacionEmpleadoTs): InvitarEmpleadoPeticionDTO {
    return {
      nombre: invitacion.nombre.trim(),
      apellidos: invitacion.apellidos.trim() || null,
      correo: invitacion.correo.trim().toLowerCase(),
      telefono: invitacion.telefono.trim() || null,
    }
  },
} as const
