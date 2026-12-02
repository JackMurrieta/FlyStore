import { describe, expect, it, vi } from 'vitest'
import { ErrorApi } from '@infraestructura/http/ErrorApi'
import type { IEmpleadosAdminService } from '../dominio/puertos/IEmpleadosAdminService'
import type { EmpleadoAdminTs } from '../dominio/EmpleadoAdminTs'
import { EmpleadosAdminModel } from './EmpleadosAdminModel'

const ana: EmpleadoAdminTs = {
  id: 1, nombreCompleto: 'Ana López', correo: 'ana@fly.mx', telefono: null, activo: true,
  fechaContratacion: '2026-11-01', ultimoAcceso: null, invitacionPendiente: false,
}

describe('EmpleadosAdminModel', () => {
  it('valida antes de invitar y no repite correos de empleados', async () => {
    const api: IEmpleadosAdminService = { listar: vi.fn(async () => [ana]), invitar: vi.fn(), cambiarEstado: vi.fn() }
    const modelo = new EmpleadosAdminModel(api)
    await modelo.cargar()
    expect(modelo.validar({ nombre: '', apellidos: '', correo: 'x', telefono: '123' })).toEqual({
      nombre: 'Escribe el nombre', correo: 'Revisa el correo; no es válido', telefono: 'Escribe un teléfono de 10 dígitos',
    })
    expect(await modelo.invitar({ nombre: 'Otra', apellidos: '', correo: 'ANA@fly.mx', telefono: '' })).toBe(false)
    expect(api.invitar).not.toHaveBeenCalled()
  })

  it('agrega al invitado con su invitación pendiente y muestra el 409 del backend', async () => {
    const invitado = { ...ana, id: 2, nombreCompleto: 'Beto Ruiz', correo: 'beto@fly.mx', invitacionPendiente: true }
    const api: IEmpleadosAdminService = { listar: vi.fn(async () => [ana]), invitar: vi.fn(async () => invitado), cambiarEstado: vi.fn() }
    const modelo = new EmpleadosAdminModel(api)
    await modelo.cargar()
    expect(await modelo.invitar({ nombre: 'Beto', apellidos: 'Ruiz', correo: 'beto@fly.mx', telefono: '' })).toBe(true)
    expect(modelo.obtenerEstado().empleados.map((e) => e.id)).toEqual([1, 2])
    expect(modelo.obtenerEstado().mensaje).toMatch(/beto@fly.mx/)

    api.invitar = vi.fn().mockRejectedValue(new ErrorApi('Ese correo ya tiene una cuenta en FlyStore.', 'NEGOCIO', 'RECURSO_YA_EXISTE', undefined, 409))
    expect(await modelo.invitar({ nombre: 'Caro', apellidos: '', correo: 'caro@fly.mx', telefono: '' })).toBe(false)
    expect(modelo.obtenerEstado().error).toMatch(/ya tiene una cuenta/)
  })
})
