import { describe, expect, it, vi } from 'vitest'
import type { IClientesAdminService } from '../dominio/puertos/IClientesAdminService'
import type { ClienteAdminTs } from '../dominio/ClienteAdminTs'
import { ClientesAdminModel } from './ClientesAdminModel'
import { ClienteAdminMapper } from './mappers/ClienteAdminMapper'

const cliente: ClienteAdminTs = {
  id: 7, nombre: 'Luis', apellidos: 'Castillo', nombreCompleto: 'Luis Castillo', correo: 'l@fly.mx', telefono: null,
  tipo: 'BASE', activo: true, fechaRegistro: '2026-11-01', pedidos: 2,
}

function servicio(): IClientesAdminService {
  return {
    buscar: vi.fn(async () => ({ clientes: [cliente], total: 41 })),
    obtenerDetalle: vi.fn(async () => ({ cliente, direcciones: [], pedidos: [] })),
    cambiarTipo: vi.fn(async (_id, tipo) => ({ ...cliente, tipo })),
    cambiarEstado: vi.fn(async (_id, activo) => ({ ...cliente, activo })),
  }
}

describe('ClientesAdminModel', () => {
  it('filtrar vuelve a la página 1 y la consulta omite lo vacío', async () => {
    const api = servicio()
    const modelo = new ClientesAdminModel(api)
    await modelo.irAPagina(3)
    expect(modelo.obtenerEstado().criterios.pagina).toBe(1)
    await modelo.cargar()
    await modelo.irAPagina(3)
    expect(modelo.obtenerEstado().criterios.pagina).toBe(3)
    await modelo.filtrar({ tipo: 'MAYOREO' })
    expect(api.buscar).toHaveBeenLastCalledWith({ texto: '', tipo: 'MAYOREO', estado: null, pagina: 1 })
    expect(ClienteAdminMapper.aConsulta({ texto: ' luis ', tipo: null, estado: 'INACTIVO', pagina: 2 })).toBe('texto=luis&estado=INACTIVO&pagina=2')
  })

  it('cambiar tipo o estado refleja al cliente en la lista y en el detalle', async () => {
    const modelo = new ClientesAdminModel(servicio())
    await modelo.cargar()
    await modelo.abrirDetalle(7)
    await modelo.cambiarTipo(cliente, 'DISTRIBUIDOR')
    expect(modelo.obtenerEstado().clientes[0]!.tipo).toBe('DISTRIBUIDOR')
    expect(modelo.obtenerEstado().detalle?.cliente.tipo).toBe('DISTRIBUIDOR')
    await modelo.cambiarEstado(cliente, false)
    expect(modelo.obtenerEstado().clientes[0]!.activo).toBe(false)
    expect(modelo.obtenerEstado().mensaje).toMatch(/ya no puede iniciar sesión/)
  })
})
