/**
 * Modelo del contenido público del sitio (Observable). El inicio se vuelve a pedir cada vez que se
 * abre (muestra lo anterior mientras llega lo nuevo); los textos del pie se piden una vez y se
 * actualizan con cada carga del inicio. Implementa ITextosSitio para el layout.
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import type { ITextosSitio } from '@compartido/contenido/ITextosSitio'
import type { TextosTiendaTs } from '@compartido/contenido/TextosTiendaTs'
import type { IContenidoSitioGateway } from '../dominio/puertos/IContenidoSitioGateway'
import { ESTADO_INICIAL_CONTENIDO_SITIO, type EstadoContenidoSitioTs } from '../dominio/ContenidoSitioTs'

export class ContenidoSitioModel extends ModeloObservable<EstadoContenidoSitioTs> implements ITextosSitio {
  private readonly gateway: IContenidoSitioGateway
  private pedidoInicio = 0

  constructor(gateway: IContenidoSitioGateway) {
    super(ESTADO_INICIAL_CONTENIDO_SITIO)
    this.gateway = gateway
  }

  /** Pide el contenido del inicio; si ya había uno, lo sigue mostrando mientras llega el nuevo. */
  public async cargarInicio(): Promise<void> {
    const numero = ++this.pedidoInicio
    this.actualizar({ faseInicio: 'cargando' })
    try {
      const inicio = await this.gateway.obtenerInicio()
      if (numero !== this.pedidoInicio) return
      this.actualizar({ inicio, faseInicio: 'listo', textos: inicio.textos, faseTextos: 'listo' })
    } catch {
      if (numero !== this.pedidoInicio) return
      // Sin backend el inicio se muestra con lo de respaldo (o con lo último que llegó).
      this.actualizar({ faseInicio: 'error' })
    }
  }

  /** Al cambiar de cuenta, los precios de las filas pueden ser otros. */
  public invalidar(): void {
    this.pedidoInicio++
    this.actualizar({ inicio: null, faseInicio: 'inicial' })
  }

  // ---------- ITextosSitio ----------

  public readonly obtenerTextos = (): TextosTiendaTs | null => this.obtenerEstado().textos

  public readonly cargarTextos = (): void => {
    const { faseTextos, faseInicio } = this.obtenerEstado()
    // Si el inicio ya viene en camino, sus textos llegan con él.
    if (faseTextos === 'listo' || faseTextos === 'cargando' || faseInicio === 'cargando') return
    this.actualizar({ faseTextos: 'cargando' })
    this.gateway.obtenerTextos()
      .then((textos) => this.actualizar({ textos, faseTextos: 'listo' }))
      .catch(() => this.actualizar({ faseTextos: 'error' }))
  }
}
