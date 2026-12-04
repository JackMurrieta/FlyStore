/**
 * Modelo de «Configuración · Cuentas bancarias» (patrón Observable; la vista se suscribe con useSyncExternalStore).
 * Valida con las reglas del dominio antes de llamar al backend. Activar una cuenta desactiva las demás.
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { ICuentasBancariasService } from '../dominio/puertos/ICuentasBancariasService'
import {
  ESTADO_INICIAL_CUENTAS, type BorradorCuentaBancariaTs, type CuentaBancariaTs, type EstadoCuentasBancariasTs,
} from '../dominio/CuentaBancariaTs'
import { ordenarCuentas, sinErrores, validarCuentaBancaria, type ErroresCuentaBancaria } from '../dominio/ReglasCuentaBancaria'
import { CuentaBancariaMapper } from './mappers/CuentaBancariaMapper'

export class CuentasBancariasModel extends ModeloObservable<EstadoCuentasBancariasTs> {
  private readonly service: ICuentasBancariasService

  constructor(service: ICuentasBancariasService) {
    super(ESTADO_INICIAL_CUENTAS)
    this.service = service
  }

  public async cargar(): Promise<void> {
    this.actualizar({ cargando: true, error: null })
    try {
      this.actualizar({ cuentas: ordenarCuentas(await this.service.listar()), cargando: false })
    } catch (error) {
      this.actualizar({ cargando: false, error: aErrorTs(error).mensaje })
    }
  }

  public validar(borrador: BorradorCuentaBancariaTs, idActual: number | null): ErroresCuentaBancaria {
    return validarCuentaBancaria(borrador, this.obtenerEstado().cuentas, idActual)
  }

  /** Alta (id null) o edición. Devuelve true si se guardó. */
  public async guardar(idActual: number | null, borrador: BorradorCuentaBancariaTs): Promise<boolean> {
    if (!sinErrores(this.validar(borrador, idActual))) return false
    return this.ejecutar(async () => {
      const guardada = idActual === null ? await this.service.crear(borrador) : await this.service.editar(idActual, borrador)
      this.reemplazar(guardada)
      if (idActual === null) return guardada.activa ? 'Cuenta agregada. Es la que verán tus clientes al pagar.' : 'Cuenta agregada.'
      return 'Cambios guardados.'
    })
  }

  /** Deja esta cuenta como la que ve el cliente en el checkout (las demás quedan inactivas). */
  public activar(cuenta: CuentaBancariaTs): Promise<boolean> {
    return this.ejecutar(async () => {
      this.reemplazar(await this.service.editar(cuenta.id, { ...CuentaBancariaMapper.aBorrador(cuenta), activa: true }))
      return `Tus clientes ahora verán la cuenta de ${cuenta.banco} al pagar por transferencia.`
    })
  }

  public eliminar(cuenta: CuentaBancariaTs): Promise<boolean> {
    return this.ejecutar(async () => {
      await this.service.eliminar(cuenta.id)
      this.actualizar({ cuentas: this.obtenerEstado().cuentas.filter((c) => c.id !== cuenta.id) })
      return cuenta.activa
        ? 'Cuenta eliminada. Mientras no actives otra, el pago por transferencia no estará disponible.'
        : 'Cuenta eliminada.'
    })
  }

  /** Al cerrar la sesión no quedan datos del panel en memoria. */
  public reiniciar(): void {
    this.establecer(ESTADO_INICIAL_CUENTAS)
  }

  public limpiarAvisos(): void {
    this.actualizar({ error: null, mensaje: null })
  }

  /** Si la guardada quedó activa, las demás pasan a inactivas (igual que en el backend). */
  private reemplazar(cuenta: CuentaBancariaTs): void {
    const otras = this.obtenerEstado().cuentas.filter((c) => c.id !== cuenta.id)
      .map((c) => (cuenta.activa && c.activa ? { ...c, activa: false } : c))
    this.actualizar({ cuentas: ordenarCuentas([...otras, cuenta]) })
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
