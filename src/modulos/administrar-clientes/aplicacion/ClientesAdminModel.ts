/**
 * Modelo de «Clientes» del panel (Observable): búsqueda paginada, detalle abierto y las dos
 * acciones del personal (tipo de cliente y estado de la cuenta).
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { IClientesAdminService } from '../dominio/puertos/IClientesAdminService'
import {
  CRITERIOS_CLIENTES_VACIOS, ESTADO_INICIAL_CLIENTES, ETIQUETA_TIPO_CLIENTE, totalPaginasClientes,
  type ClienteAdminTs, type CriteriosClientesTs, type EstadoClientesAdminTs, type TipoClienteTs,
} from '../dominio/ClienteAdminTs'

export class ClientesAdminModel extends ModeloObservable<EstadoClientesAdminTs> {
  private readonly service: IClientesAdminService
  private consulta = 0

  constructor(service: IClientesAdminService) {
    super(ESTADO_INICIAL_CLIENTES)
    this.service = service
  }

  public cargar(): Promise<void> {
    return this.buscar(this.obtenerEstado().criterios)
  }

  /** Nueva búsqueda desde la página 1. */
  public filtrar(cambios: Partial<Omit<CriteriosClientesTs, 'pagina'>>): Promise<void> {
    return this.buscar({ ...this.obtenerEstado().criterios, ...cambios, pagina: 1 })
  }

  public limpiarFiltros(): Promise<void> {
    return this.buscar(CRITERIOS_CLIENTES_VACIOS)
  }

  public irAPagina(pagina: number): Promise<void> {
    const ultima = totalPaginasClientes(this.obtenerEstado().total)
    return this.buscar({ ...this.obtenerEstado().criterios, pagina: Math.min(Math.max(1, pagina), ultima) })
  }

  public async abrirDetalle(id: number): Promise<void> {
    this.actualizar({ cargandoDetalle: true, errorDetalle: null, detalle: null, mensaje: null })
    try {
      this.actualizar({ detalle: await this.service.obtenerDetalle(id), cargandoDetalle: false })
    } catch (error) {
      this.actualizar({ cargandoDetalle: false, errorDetalle: aErrorTs(error).mensaje })
    }
  }

  public cerrarDetalle(): void {
    this.actualizar({ detalle: null, errorDetalle: null })
  }

  public cambiarTipo(cliente: ClienteAdminTs, tipo: TipoClienteTs): Promise<boolean> {
    return this.ejecutar(() => this.service.cambiarTipo(cliente.id, tipo),
      `${cliente.nombreCompleto} ahora es cliente ${ETIQUETA_TIPO_CLIENTE[tipo]}.`)
  }

  public cambiarEstado(cliente: ClienteAdminTs, activo: boolean): Promise<boolean> {
    return this.ejecutar(() => this.service.cambiarEstado(cliente.id, activo), activo
      ? `La cuenta de ${cliente.nombreCompleto} está activa otra vez.`
      : `La cuenta de ${cliente.nombreCompleto} quedó desactivada; ya no puede iniciar sesión.`)
  }

  /** Al cerrar la sesión no quedan datos del panel en memoria. */
  public reiniciar(): void {
    this.establecer(ESTADO_INICIAL_CLIENTES)
  }

  public limpiarAvisos(): void {
    this.actualizar({ error: null, mensaje: null, errorDetalle: null })
  }

  private async buscar(criterios: CriteriosClientesTs): Promise<void> {
    const numero = ++this.consulta
    this.actualizar({ cargando: true, error: null, criterios })
    try {
      const pagina = await this.service.buscar(criterios)
      if (numero !== this.consulta) return
      this.actualizar({ clientes: pagina.clientes, total: pagina.total, cargando: false })
    } catch (error) {
      if (numero !== this.consulta) return
      this.actualizar({ cargando: false, error: aErrorTs(error).mensaje })
    }
  }

  /** Aplica el cliente devuelto por el backend en la lista y en el detalle abierto. */
  private async ejecutar(accion: () => Promise<ClienteAdminTs>, mensaje: string): Promise<boolean> {
    this.actualizar({ guardando: true, errorDetalle: null, mensaje: null })
    try {
      const cliente = await accion()
      const { clientes, detalle } = this.obtenerEstado()
      this.actualizar({
        guardando: false,
        mensaje,
        clientes: clientes.map((c) => (c.id === cliente.id ? cliente : c)),
        detalle: detalle && detalle.cliente.id === cliente.id ? { ...detalle, cliente } : detalle,
      })
      return true
    } catch (error) {
      this.actualizar({ guardando: false, errorDetalle: aErrorTs(error).mensaje })
      return false
    }
  }
}
