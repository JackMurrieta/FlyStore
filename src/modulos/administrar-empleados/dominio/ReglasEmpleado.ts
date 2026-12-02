/**
 * Reglas de la invitación de empleados (las mismas que valida el backend).
 */

import type { EmpleadoAdminTs, InvitacionEmpleadoTs } from './EmpleadoAdminTs'

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface ErroresInvitacion {
  readonly nombre?: string
  readonly apellidos?: string
  readonly correo?: string
  readonly telefono?: string
}

export function validarInvitacion(invitacion: InvitacionEmpleadoTs, empleados: readonly EmpleadoAdminTs[]): ErroresInvitacion {
  const errores: Record<string, string> = {}
  const nombre = invitacion.nombre.trim()
  if (!nombre) errores.nombre = 'Escribe el nombre'
  else if (nombre.length > 80) errores.nombre = 'Máximo 80 caracteres'
  if (invitacion.apellidos.trim().length > 120) errores.apellidos = 'Máximo 120 caracteres'
  const correo = invitacion.correo.trim().toLowerCase()
  if (!correo) errores.correo = 'Escribe el correo'
  else if (!CORREO.test(correo) || correo.length > 120) errores.correo = 'Revisa el correo; no es válido'
  else if (empleados.some((e) => e.correo.toLowerCase() === correo)) errores.correo = 'Ya hay un empleado con ese correo'
  const digitos = invitacion.telefono.replace(/\D/g, '')
  if (invitacion.telefono.trim() && (digitos.length < 10 || digitos.length > 15)) errores.telefono = 'Escribe un teléfono de 10 dígitos'
  return errores
}

export function sinErrores(errores: object): boolean {
  return Object.values(errores).every((valor) => !valor)
}

/** Activos primero, luego por nombre. */
export function ordenarEmpleados(empleados: readonly EmpleadoAdminTs[]): EmpleadoAdminTs[] {
  return [...empleados].sort((a, b) => Number(b.activo) - Number(a.activo) || a.nombreCompleto.localeCompare(b.nombreCompleto, 'es'))
}
