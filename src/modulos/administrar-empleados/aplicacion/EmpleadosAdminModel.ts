/**
 * Modelo de «Empleados» del panel (Observable). Solo el administrador lo usa.
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { IEmpleadosAdminService } from '../dominio/puertos/IEmpleadosAdminService'
import {
  ESTADO_INICIAL_EMPLEADOS, type EmpleadoAdminTs, type EstadoEmpleadosAdminTs, type InvitacionEmpleadoTs,
} from '../dominio/EmpleadoAdminTs'
import { ordenarEmpleados, sinErrores, validarInvitacion, type ErroresInvitacion } from '../dominio/ReglasEmpleado'

export class EmpleadosAdminModel extends ModeloObservable<EstadoEmpleadosAdminTs> {
  private readonly service: IEmpleadosAdminService

  constructor(service: IEmpleadosAdminService) {
    super(ESTADO_INICIAL_EMPLEADOS)
    this.service = service
  }

  public async cargar(): Promise<void> {
    this.actualizar({ cargando: true, error: null })
    try {
      this.actualizar({ empleados: ordenarEmpleados(await this.service.listar()), cargando: false })
    } catch (error) {
      this.actualizar({ cargando: false, error: aErrorTs(error).mensaje })
    }
  }

  public validar(invitacion: InvitacionEmpleadoTs): ErroresInvitacion {
    return validarInvitacion(invitacion, this.obtenerEstado().empleados)
  }

  public invitar(invitacion: InvitacionEmpleadoTs): Promise<boolean> {
    if (!sinErrores(this.validar(invitacion))) return Promise.resolve(false)
    return this.ejecutar(async () => {
      const empleado = await this.service.invitar(invitacion)
      this.reemplazar(empleado)
      return `Enviamos la invitación a ${empleado.correo}. El enlace sirve para crear su contraseña.`
    })
  }

  public cambiarEstado(empleado: EmpleadoAdminTs, activo: boolean): Promise<boolean> {
    return this.ejecutar(async () => {
      this.reemplazar(await this.service.cambiarEstado(empleado.id, activo))
      return activo
        ? `${empleado.nombreCompleto} puede volver a entrar al panel.`
        : `${empleado.nombreCompleto} quedó dado de baja; ya no puede iniciar sesión.`
    })
  }

  /** Al cerrar la sesión no quedan datos del panel en memoria. */
  public reiniciar(): void {
    this.establecer(ESTADO_INICIAL_EMPLEADOS)
  }

  public limpiarAvisos(): void {
    this.actualizar({ error: null, mensaje: null })
  }

  private reemplazar(empleado: EmpleadoAdminTs): void {
    const otros = this.obtenerEstado().empleados.filter((e) => e.id !== empleado.id)
    this.actualizar({ empleados: ordenarEmpleados([...otros, empleado]) })
  }

  private async ejecutar(accion: () => Promise<string>): Promise<boolean> {
    this.actualizar({ guardando: true, error: null, mensaje: null })
    try {
      const mensaje = await accion()
      this.actualizar({ guardando: false, mensaje })
      return true
    } catch (error) {
      this.actualizar({ guardando: false, error: aErrorTs(error).mensaje })
      return false
    }
  }
}
