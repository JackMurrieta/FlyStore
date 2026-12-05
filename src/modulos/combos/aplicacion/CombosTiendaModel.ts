/**
 * Lista de combos a la venta (página /combos y fila del inicio). Patrón Observable.
 * Se carga una vez por visita; «recargar» vuelve a pedirla.
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { ICombosTiendaService } from '../dominio/puertos/ICombosTiendaService'
import type { ComboTiendaTs } from '../dominio/ComboTiendaTs'

export interface EstadoCombosTienda {
  readonly combos: readonly ComboTiendaTs[]
  readonly cargando: boolean
  /** Ya respondió el backend al menos una vez (para no parpadear «sin combos»). */
  readonly cargado: boolean
  readonly error: string | null
}

const ESTADO_INICIAL: EstadoCombosTienda = { combos: [], cargando: false, cargado: false, error: null }

export class CombosTiendaModel extends ModeloObservable<EstadoCombosTienda> {
  private readonly service: ICombosTiendaService
  private solicitud = 0

  constructor(service: ICombosTiendaService) {
    super(ESTADO_INICIAL)
    this.service = service
  }

  public cargar = async (): Promise<void> => {
    const numero = ++this.solicitud
    this.actualizar({ cargando: true, error: null })
    try {
      const combos = await this.service.listar()
      if (numero === this.solicitud) this.actualizar({ combos, cargando: false, cargado: true })
    } catch (error) {
      if (numero === this.solicitud) this.actualizar({ cargando: false, cargado: true, error: aErrorTs(error).mensaje })
    }
  }
}
