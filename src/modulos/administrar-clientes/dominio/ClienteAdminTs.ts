/**
 * Administrar clientes · Compradores registrados vistos desde el panel. El personal consulta sus
 * datos, direcciones y pedidos, cambia su tipo de cliente (define el precio que ve) y puede
 * desactivar su cuenta. Los datos personales solo los edita el cliente.
 */

export const TIPOS_CLIENTE = ['BASE', 'MAYOREO', 'DISTRIBUIDOR', 'EMPRENDEDOR', 'SOCIO_COMERCIAL'] as const
export type TipoClienteTs = (typeof TIPOS_CLIENTE)[number]

export const ETIQUETA_TIPO_CLIENTE: Readonly<Record<TipoClienteTs, string>> = {
  BASE: 'Base',
  MAYOREO: 'Mayoreo',
  DISTRIBUIDOR: 'Distribuidor',
  EMPRENDEDOR: 'Emprendedor',
  SOCIO_COMERCIAL: 'Socio comercial',
}

export function esTipoCliente(valor: string | null | undefined): valor is TipoClienteTs {
  return (TIPOS_CLIENTE as readonly string[]).includes(valor ?? '')
}

export interface ClienteAdminTs {
  readonly id: number
  readonly nombre: string
  readonly apellidos: string
  readonly nombreCompleto: string
  readonly correo: string
  readonly telefono: string | null
  readonly tipo: TipoClienteTs
  readonly activo: boolean
  /** AAAA-MM-DD */
  readonly fechaRegistro: string | null
  readonly pedidos: number
}

export interface DireccionClienteTs {
  readonly id: number
  readonly nombreCompleto: string
  readonly telefono: string
  readonly direccion: string
  readonly ciudad: string
  readonly estado: string
  readonly referencias: string | null
  readonly predeterminada: boolean
}

export interface PedidoClienteTs {
  readonly folio: string
  readonly fecha: Date | null
  readonly total: number
  readonly metodoPago: string
  readonly estado: string
}

export interface ClienteDetalleTs {
  readonly cliente: ClienteAdminTs
  readonly direcciones: readonly DireccionClienteTs[]
  readonly pedidos: readonly PedidoClienteTs[]
}

export type EstadoCuentaFiltroTs = 'ACTIVO' | 'INACTIVO'

export interface CriteriosClientesTs {
  readonly texto: string
  readonly tipo: TipoClienteTs | null
  readonly estado: EstadoCuentaFiltroTs | null
  readonly pagina: number
}

export const CLIENTES_POR_PAGINA = 20
export const CRITERIOS_CLIENTES_VACIOS: CriteriosClientesTs = { texto: '', tipo: null, estado: null, pagina: 1 }

export interface PaginaClientesTs {
  readonly clientes: readonly ClienteAdminTs[]
  readonly total: number
}

export interface EstadoClientesAdminTs {
  readonly clientes: readonly ClienteAdminTs[]
  readonly total: number
  readonly criterios: CriteriosClientesTs
  readonly cargando: boolean
  readonly detalle: ClienteDetalleTs | null
  readonly cargandoDetalle: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly errorDetalle: string | null
  readonly mensaje: string | null
}

export const ESTADO_INICIAL_CLIENTES: EstadoClientesAdminTs = {
  clientes: [], total: 0, criterios: CRITERIOS_CLIENTES_VACIOS, cargando: false,
  detalle: null, cargandoDetalle: false, guardando: false, error: null, errorDetalle: null, mensaje: null,
}

export function totalPaginasClientes(total: number): number {
  return Math.max(1, Math.ceil(total / CLIENTES_POR_PAGINA))
}

export function hayFiltrosClientes(criterios: CriteriosClientesTs): boolean {
  return Boolean(criterios.texto.trim() || criterios.tipo || criterios.estado)
}
