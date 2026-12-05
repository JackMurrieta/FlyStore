/**
 * Detalle de un combo (/combos/:id) y su «Agregar al carrito». Igual que la ficha de producto:
 * sin sesión guarda el agregado pendiente y pide iniciar sesión; al volver lo completa.
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { ErrorTs } from '@compartido/tipos/ErrorTs'
import { ErrorApi } from '@infraestructura/http/ErrorApi'
import type { ICombosTiendaService } from '../dominio/puertos/ICombosTiendaService'
import type { ICarritoCombos } from '../dominio/puertos/ICarritoCombos'
import type { IComboPendiente } from '../dominio/puertos/IComboPendiente'
import type { ComboTiendaTs } from '../dominio/ComboTiendaTs'
import { limitarCombos } from '../dominio/ReglasCombos'

/** Quién ve el combo según la sesión. */
export type CompradorCombo = 'verificando' | 'anonimo' | 'cliente' | 'personal'

export const MENSAJE_PERSONAL_COMBO = 'Las cuentas del personal no compran en la tienda. Entra con una cuenta de cliente para agregar combos.'

export interface EstadoDetalleCombo {
  readonly idCombo: number | null
  readonly combo: ComboTiendaTs | null
  readonly cargando: boolean
  readonly error: ErrorTs | null
  readonly cantidad: number
  readonly agregando: boolean
  /** Último agregado que salió bien (aviso «Agregado al carrito»). */
  readonly agregado: { readonly nombre: string; readonly cantidad: number } | null
  readonly errorAgregar: string | null
  readonly pideSesion: boolean
}

const ESTADO_INICIAL: EstadoDetalleCombo = {
  idCombo: null, combo: null, cargando: false, error: null, cantidad: 1,
  agregando: false, agregado: null, errorAgregar: null, pideSesion: false,
}

export class DetalleComboModel extends ModeloObservable<EstadoDetalleCombo> {
  private readonly service: ICombosTiendaService
  private readonly carrito: ICarritoCombos
  private readonly pendientes: IComboPendiente
  private solicitud = 0

  constructor(service: ICombosTiendaService, carrito: ICarritoCombos, pendientes: IComboPendiente) {
    super(ESTADO_INICIAL)
    this.service = service
    this.carrito = carrito
    this.pendientes = pendientes
  }

  public cargar = async (idCombo: number): Promise<void> => {
    const numero = ++this.solicitud
    const mismo = this.obtenerEstado().idCombo === idCombo
    this.actualizar({
      idCombo, cargando: true, error: null,
      ...(mismo ? {} : { combo: null, cantidad: 1, agregado: null, errorAgregar: null, pideSesion: false }),
    })
    try {
      const combo = await this.service.obtener(idCombo)
      if (numero !== this.solicitud) return
      this.actualizar({ combo, cargando: false, cantidad: limitarCombos(this.obtenerEstado().cantidad, combo.disponibles) })
    } catch (error) {
      if (numero !== this.solicitud) return
      const tipoNegocio = error instanceof ErrorApi && (error.statusHTTP === 404 || error.statusHTTP === 400)
      this.actualizar({ cargando: false, combo: null, error: tipoNegocio ? { mensaje: error.message, tipo: 'negocio' } : aErrorTs(error) })
    }
  }

  public cambiarCantidad = (cantidad: number): void => {
    const combo = this.obtenerEstado().combo
    this.actualizar({ cantidad: limitarCombos(cantidad, combo?.disponibles ?? 1), errorAgregar: null })
  }

  /** «Agregar al carrito». Sin sesión deja el agregado pendiente y pide iniciar sesión o crear cuenta. */
  public agregarAlCarrito = async (comprador: CompradorCombo): Promise<void> => {
    const { combo, cantidad, agregando } = this.obtenerEstado()
    if (!combo || agregando || comprador === 'verificando') return
    if (combo.disponibles <= 0) {
      this.actualizar({ errorAgregar: 'Este combo está agotado.' })
      return
    }
    if (comprador === 'personal') {
      this.actualizar({ errorAgregar: MENSAJE_PERSONAL_COMBO })
      return
    }
    if (comprador === 'anonimo') {
      this.pendientes.guardar({ idCombo: combo.id, cantidad })
      this.actualizar({ pideSesion: true, errorAgregar: null })
      return
    }
    await this.enviar(combo, cantidad)
  }

  /** Al volver de iniciar sesión o confirmar la cuenta: agrega lo que quedó pendiente de este combo. */
  public completarPendiente = async (comprador: CompradorCombo): Promise<void> => {
    const { combo, agregando } = this.obtenerEstado()
    const pendiente = this.pendientes.obtener()
    if (!combo || agregando || !pendiente || pendiente.idCombo !== combo.id) return
    if (comprador === 'personal') {
      this.pendientes.limpiar()
      this.actualizar({ errorAgregar: MENSAJE_PERSONAL_COMBO })
      return
    }
    if (comprador !== 'cliente') return
    if (combo.disponibles <= 0) {
      this.pendientes.limpiar()
      this.actualizar({ errorAgregar: 'El combo se agotó mientras iniciabas sesión.' })
      return
    }
    const cantidad = limitarCombos(pendiente.cantidad, combo.disponibles)
    this.actualizar({ cantidad })
    await this.enviar(combo, cantidad)
  }

  public cerrarDialogoSesion = (): void => this.actualizar({ pideSesion: false })

  public cerrarAgregado = (): void => this.actualizar({ agregado: null })

  public reiniciar = (): void => {
    this.solicitud++
    this.establecer(ESTADO_INICIAL)
  }

  private async enviar(combo: ComboTiendaTs, cantidad: number): Promise<void> {
    this.actualizar({ agregando: true, errorAgregar: null, agregado: null, pideSesion: false })
    try {
      await this.carrito.agregar(combo.id, cantidad)
      this.pendientes.limpiar()
      this.actualizar({ agregando: false, agregado: { nombre: combo.nombre, cantidad } })
    } catch (error) {
      if (error instanceof ErrorApi && error.statusHTTP === 401) {
        // La sesión venció: se guarda lo elegido y se pide entrar de nuevo.
        this.pendientes.guardar({ idCombo: combo.id, cantidad })
        this.actualizar({ agregando: false, pideSesion: true })
        return
      }
      this.pendientes.limpiar()
      const mensaje = error instanceof ErrorApi && error.statusHTTP === 403
        ? MENSAJE_PERSONAL_COMBO
        : error instanceof ErrorApi ? error.message : 'No pudimos agregar el combo. Inténtalo de nuevo.'
      this.actualizar({ agregando: false, errorAgregar: mensaje })
    }
  }
}
