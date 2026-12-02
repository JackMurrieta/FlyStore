/**
 * Modelo de «Códigos de descuento» del panel (Observable). Valida con las reglas del dominio antes
 * de enviar y refleja en la lista lo que devuelve el backend (vigencia y usos ya calculados).
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { ICodigosDescuentoService } from '../dominio/puertos/ICodigosDescuentoService'
import {
  ESTADO_INICIAL_CODIGOS, type BorradorCodigoTs, type CodigoDescuentoTs, type EstadoCodigosTs,
} from '../dominio/CodigoDescuentoTs'
import { sinErrores, validarCodigo, type ErroresCodigo } from '../dominio/ReglasCodigo'

export class CodigosDescuentoModel extends ModeloObservable<EstadoCodigosTs> {
  private readonly service: ICodigosDescuentoService

  constructor(service: ICodigosDescuentoService) {
    super(ESTADO_INICIAL_CODIGOS)
    this.service = service
  }

  public async cargar(): Promise<void> {
    this.actualizar({ cargando: true, error: null })
    try {
      this.actualizar({ codigos: await this.service.listar(), cargando: false })
    } catch (error) {
      this.actualizar({ cargando: false, error: aErrorTs(error).mensaje })
    }
  }

  public validar(borrador: BorradorCodigoTs, actual: CodigoDescuentoTs | null): ErroresCodigo {
    return validarCodigo(borrador, this.obtenerEstado().codigos, actual)
  }

  public guardar(actual: CodigoDescuentoTs | null, borrador: BorradorCodigoTs): Promise<boolean> {
    if (!sinErrores(this.validar(borrador, actual))) return Promise.resolve(false)
    return this.ejecutar(async () => {
      const guardado = actual ? await this.service.editar(actual.id, borrador) : await this.service.crear(borrador)
      this.reemplazar(guardado, !actual)
      return actual ? `Código ${guardado.codigo} actualizado.` : `Código ${guardado.codigo} creado.`
    })
  }

  public cambiarEstado(codigo: CodigoDescuentoTs, activo: boolean): Promise<boolean> {
    return this.ejecutar(async () => {
      this.reemplazar(await this.service.cambiarEstado(codigo.id, activo), false)
      return activo ? `Código ${codigo.codigo} activado.` : `Código ${codigo.codigo} desactivado; ya no se puede canjear.`
    })
  }

  public buscarProductos = (texto: string): Promise<ProductoReferenciaTs[]> => this.service.buscarProductos(texto)

  /** Al cerrar la sesión no quedan datos del panel en memoria. */
  public reiniciar(): void {
    this.establecer(ESTADO_INICIAL_CODIGOS)
  }

  public limpiarAvisos(): void {
    this.actualizar({ error: null, mensaje: null })
  }

  private reemplazar(codigo: CodigoDescuentoTs, nuevo: boolean): void {
    const codigos = this.obtenerEstado().codigos
    this.actualizar({ codigos: nuevo ? [codigo, ...codigos] : codigos.map((c) => (c.id === codigo.id ? codigo : c)) })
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
