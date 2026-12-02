import { describe, expect, it, vi } from 'vitest'
import type { IMarcasAdminService } from '../dominio/puertos/IMarcasAdminService'
import type { MarcaAdminTs } from '../dominio/MarcaAdminTs'
import { MarcasAdminModel } from './MarcasAdminModel'
import { MarcaAdminMapper } from './mappers/MarcaAdminMapper'

const fly: MarcaAdminTs = { id: 1, nombre: 'Fly', logoUrl: null, activa: true, productos: 3 }
const vacia: MarcaAdminTs = { id: 2, nombre: 'Atlas', logoUrl: null, activa: false, productos: 0 }

describe('MarcasAdminModel', () => {
  it('ordena activas primero, no repite nombres y oculta con la misma marca', async () => {
    const api: IMarcasAdminService = {
      listar: vi.fn(async () => [vacia, fly]),
      crear: vi.fn(), eliminar: vi.fn(),
      editar: vi.fn(async (_id, b) => ({ ...fly, activa: b.activa })),
    }
    const modelo = new MarcasAdminModel(api)
    await modelo.cargar()
    expect(modelo.obtenerEstado().marcas.map((m) => m.nombre)).toEqual(['Fly', 'Atlas'])
    expect(await modelo.guardar(null, { nombre: ' fly ', activa: true, logo: null, quitarLogo: false })).toBe(false)
    expect(api.crear).not.toHaveBeenCalled()
    await modelo.cambiarEstado(fly, false)
    expect(api.editar).toHaveBeenCalledWith(1, { nombre: 'Fly', activa: false, logo: null, quitarLogo: false })
    expect(modelo.obtenerEstado().mensaje).toMatch(/ya no se ven en la tienda/)
  })

  it('la petición limpia el nombre y solo quita el logo si no se eligió otro', () => {
    const logo = new File(['x'], 'logo.png', { type: 'image/png' })
    expect(MarcaAdminMapper.aPeticion({ nombre: '  New   Era ', activa: true, logo: null, quitarLogo: true }))
      .toEqual({ nombre: 'New Era', activo: true, quitar_logo: true })
    expect(MarcaAdminMapper.aPeticion({ nombre: 'Fly', activa: true, logo, quitarLogo: true }).quitar_logo).toBe(false)
  })
})
