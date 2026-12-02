/** Contratos de /api/admin/clientes (snake_case). */

export interface ClienteAdminDTO {
  readonly id: number
  readonly nombre: string | null
  readonly apellidos: string | null
  readonly correo: string | null
  readonly telefono: string | null
  readonly tipo_cliente: string | null
  readonly activo: boolean
  readonly fecha_registro: string | null
  readonly pedidos: number
}

export interface PaginaClientesDTO {
  readonly clientes: readonly ClienteAdminDTO[]
  readonly total_encontrado: number
  readonly pagina: number
  readonly tamano: number
}

export interface DireccionClienteDTO {
  readonly id: number
  readonly nombre_completo: string | null
  readonly telefono: string | null
  readonly direccion: string | null
  readonly ciudad: string | null
  readonly estado: string | null
  readonly referencias: string | null
  readonly predeterminada: boolean
}

export interface PedidoResumenClienteDTO {
  readonly folio: string
  readonly fecha_creacion: string | null
  readonly total: number
  readonly metodo_pago: string | null
  readonly estado: string
}

export interface ClienteDetalleAdminDTO {
  readonly cliente: ClienteAdminDTO
  readonly direcciones: readonly DireccionClienteDTO[]
  readonly pedidos: readonly PedidoResumenClienteDTO[]
}
