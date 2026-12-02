import {
  esTipoCliente, type ClienteAdminTs, type ClienteDetalleTs, type CriteriosClientesTs, type DireccionClienteTs,
  type PaginaClientesTs, type PedidoClienteTs,
} from '../../dominio/ClienteAdminTs'
import type {
  ClienteAdminDTO, ClienteDetalleAdminDTO, DireccionClienteDTO, PaginaClientesDTO, PedidoResumenClienteDTO,
} from '../dto/ClientesAdminDTO'

export const ClienteAdminMapper = {
  aClienteTs(dto: ClienteAdminDTO): ClienteAdminTs {
    const nombre = dto.nombre?.trim() ?? ''
    const apellidos = dto.apellidos?.trim() ?? ''
    return {
      id: dto.id,
      nombre,
      apellidos,
      nombreCompleto: [nombre, apellidos].filter(Boolean).join(' ') || 'Sin nombre',
      correo: dto.correo ?? '',
      telefono: dto.telefono || null,
      tipo: esTipoCliente(dto.tipo_cliente) ? dto.tipo_cliente : 'BASE',
      activo: dto.activo !== false,
      fechaRegistro: dto.fecha_registro ?? null,
      pedidos: dto.pedidos ?? 0,
    }
  },

  aPaginaTs(dto: PaginaClientesDTO): PaginaClientesTs {
    return { clientes: dto.clientes.map(ClienteAdminMapper.aClienteTs), total: dto.total_encontrado }
  },

  aDireccionTs(dto: DireccionClienteDTO): DireccionClienteTs {
    return {
      id: dto.id, nombreCompleto: dto.nombre_completo ?? '', telefono: dto.telefono ?? '', direccion: dto.direccion ?? '',
      ciudad: dto.ciudad ?? '', estado: dto.estado ?? '', referencias: dto.referencias || null, predeterminada: dto.predeterminada,
    }
  },

  aPedidoTs(dto: PedidoResumenClienteDTO): PedidoClienteTs {
    const fecha = dto.fecha_creacion ? new Date(dto.fecha_creacion) : null
    return {
      folio: dto.folio,
      fecha: fecha && !Number.isNaN(fecha.getTime()) ? fecha : null,
      total: Number(dto.total ?? 0),
      metodoPago: dto.metodo_pago ?? '',
      estado: dto.estado,
    }
  },

  aDetalleTs(dto: ClienteDetalleAdminDTO): ClienteDetalleTs {
    return {
      cliente: ClienteAdminMapper.aClienteTs(dto.cliente),
      direcciones: dto.direcciones.map(ClienteAdminMapper.aDireccionTs),
      pedidos: dto.pedidos.map(ClienteAdminMapper.aPedidoTs),
    }
  },

  /** Query string de la búsqueda (omite lo vacío). */
  aConsulta(criterios: CriteriosClientesTs): string {
    const params = new URLSearchParams()
    if (criterios.texto.trim()) params.set('texto', criterios.texto.trim())
    if (criterios.tipo) params.set('tipo', criterios.tipo)
    if (criterios.estado) params.set('estado', criterios.estado)
    params.set('pagina', String(criterios.pagina))
    return params.toString()
  },
} as const
