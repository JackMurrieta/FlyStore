import { CombosTiendaModel } from './CombosTiendaModel'
import { DetalleComboModel } from './DetalleComboModel'
import type { ICombosTiendaService } from '../dominio/puertos/ICombosTiendaService'
import type { ICarritoCombos } from '../dominio/puertos/ICarritoCombos'
import type { IComboPendiente } from '../dominio/puertos/IComboPendiente'

/** Modelos de los combos de la tienda (los crea app/contenedor.ts). */
export interface ModelosCombos {
  readonly lista: CombosTiendaModel
  readonly detalle: DetalleComboModel
}

export function crearModelosCombos(service: ICombosTiendaService, carrito: ICarritoCombos, pendientes: IComboPendiente): ModelosCombos {
  return { lista: new CombosTiendaModel(service), detalle: new DetalleComboModel(service, carrito, pendientes) }
}
