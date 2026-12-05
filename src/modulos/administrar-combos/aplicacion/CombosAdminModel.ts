/**
 * Modelo de «Combos» del panel (patrón Observable; la vista se suscribe con useSyncExternalStore).
 * Valida con las reglas del dominio antes de llamar al backend y mantiene la lista al día.
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { ICombosAdminService } from '../dominio/puertos/ICombosAdminService'
import {
  ESTADO_INICIAL_COMBOS, type BorradorComboTs, type ComboAdminTs, type EstadoCombosAdminTs, type ProductoConVariantesTs,
} from '../dominio/ComboAdminTs'
import { borradorDe, sinErrores, validarCombo, type ErroresCombo } from '../dominio/ReglasCombo'

export class CombosAdminModel extends ModeloObservable<EstadoCombosAdminTs> {
  private readonly service: ICombosAdminService

  constructor(service: ICombosAdminService) {
    super(ESTADO_INICIAL_COMBOS)
    this.service = service
  }

  public async cargar(): Promise<void> {
    this.actualizar({ cargando: true, error: null })
    try {
      this.actualizar({ combos: await this.service.listar(), cargando: false })
    } catch (error) {
      this.actualizar({ cargando: false, error: aErrorTs(error).mensaje })
    }
  }

  public validar(borrador: BorradorComboTs, idActual: number | null): ErroresCombo {
    return validarCombo(borrador, this.obtenerEstado().combos, idActual)
  }

  /** Alta (actual null) o edición. Devuelve true si se guardó. */
  public async guardar(actual: ComboAdminTs | null, borrador: BorradorComboTs): Promise<boolean> {
    if (!sinErrores(this.validar(borrador, actual?.id ?? null))) return false
    return this.ejecutar(async () => {
      const guardado = actual === null ? await this.service.crear(borrador) : await this.service.editar(actual.id, borrador)
      this.reemplazar(guardado)
      return actual === null ? `Combo «${guardado.nombre}» creado.` : 'Cambios guardados.'
    })
  }

  /** Activar o desactivar: desactivado no se ve en la tienda ni se puede finalizar una compra con él. */
  public cambiarActivo(combo: ComboAdminTs, activo: boolean): Promise<boolean> {
    return this.ejecutar(async () => {
      this.reemplazar(await this.service.editar(combo.id, { ...borradorDe(combo), activo }))
      return activo ? `«${combo.nombre}» está activo.` : `«${combo.nombre}» se desactivó y ya no se muestra en la tienda.`
    })
  }

  /** Lo borra si nadie lo ha comprado; si ya está en pedidos registrados, el backend lo desactiva. */
  public darDeBaja(combo: ComboAdminTs): Promise<boolean> {
    return this.ejecutar(async () => {
      const baja = await this.service.darDeBaja(combo.id)
      if (baja.combo) this.reemplazar(baja.combo)
      else this.actualizar({ combos: this.obtenerEstado().combos.filter((c) => c.id !== combo.id) })
      return baja.mensaje
    })
  }

  public buscarProductos = (texto: string): Promise<ProductoReferenciaTs[]> => this.service.buscarProductos(texto)

  public obtenerProducto = (id: number): Promise<ProductoConVariantesTs> => this.service.obtenerProducto(id)

  /** Al cerrar la sesión no quedan datos del panel en memoria. */
  public reiniciar(): void {
    this.establecer(ESTADO_INICIAL_COMBOS)
  }

  public limpiarAvisos(): void {
    this.actualizar({ error: null, mensaje: null })
  }

  private reemplazar(combo: ComboAdminTs): void {
    const combos = this.obtenerEstado().combos
    this.actualizar({ combos: combos.some((c) => c.id === combo.id) ? combos.map((c) => (c.id === combo.id ? combo : c)) : [combo, ...combos] })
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
