import { describe, expect, it, vi } from 'vitest'
import type { ISubcategoriasAdminService } from '../dominio/puertos/ISubcategoriasAdminService'
import type { LineaSubcategoriasTs, SubcategoriaAdminTs } from '../dominio/SubcategoriaAdminTs'
import { SubcategoriasAdminModel } from './SubcategoriasAdminModel'
import { SubcategoriaAdminMapper } from './mappers/SubcategoriaAdminMapper'

const snapback: SubcategoriaAdminTs = { id: 5, nombre: 'Snapback', descripcion: null, idCategoria: 1, categoria: 'Caps', productos: 4 }
const caps: LineaSubcategoriasTs = { id: 1, nombre: 'Caps', subcategorias: [snapback] }
const essence: LineaSubcategoriasTs = { id: 2, nombre: 'Essence', subcategorias: [] }
const lineas = [caps, essence]

function servicio(cambios: Partial<ISubcategoriasAdminService> = {}): ISubcategoriasAdminService {
  return { listar: vi.fn(async () => lineas), crear: vi.fn(), editar: vi.fn(), eliminar: vi.fn(), ...cambios }
}

describe('SubcategoriasAdminModel', () => {
  it('no repite el nombre en la misma línea, pero sí en otra', async () => {
    const api = servicio({ crear: vi.fn(async () => ({ ...snapback, id: 9, idCategoria: 2, categoria: 'Essence', productos: 0 })) })
    const modelo = new SubcategoriasAdminModel(api)
    await modelo.cargar()
    expect(await modelo.guardar(null, { nombre: ' snapback ', descripcion: '', idCategoria: 1 })).toBe(false)
    expect(api.crear).not.toHaveBeenCalled()
    expect(await modelo.guardar(null, { nombre: 'Snapback', descripcion: '', idCategoria: 2 })).toBe(true)
    expect(modelo.obtenerEstado().lineas.at(1)?.subcategorias.map((s) => s.id)).toEqual([9])
    expect(modelo.obtenerEstado().mensaje).toBe('Subcategoría «Snapback» agregada a Essence.')
  })

  it('con productos no deja cambiarla de línea', async () => {
    const api = servicio()
    const modelo = new SubcategoriasAdminModel(api)
    await modelo.cargar()
    expect(modelo.validar({ nombre: 'Snapback', descripcion: '', idCategoria: 2 }, snapback).idCategoria)
      .toBe('Tiene productos: no puede cambiar de línea')
    expect(modelo.validar({ nombre: 'Snapback', descripcion: '', idCategoria: 1 }, snapback)).toEqual({})
  })

  it('al moverla la quita de la línea anterior y al borrarla desaparece', async () => {
    const vacia = { ...snapback, productos: 0 }
    const api = servicio({
      listar: vi.fn(async () => [{ ...caps, subcategorias: [vacia] }, essence]),
      editar: vi.fn(async () => ({ ...vacia, idCategoria: 2, categoria: 'Essence' })),
      eliminar: vi.fn(async () => undefined),
    })
    const modelo = new SubcategoriasAdminModel(api)
    await modelo.cargar()
    await modelo.guardar(vacia, { nombre: 'Snapback', descripcion: '', idCategoria: 2 })
    expect(modelo.obtenerEstado().lineas.map((l) => l.subcategorias.length)).toEqual([0, 1])
    await modelo.eliminar(vacia)
    expect(modelo.obtenerEstado().lineas.map((l) => l.subcategorias.length)).toEqual([0, 0])
  })

  it('la petición limpia el nombre y manda null sin descripción', () => {
    expect(SubcategoriaAdminMapper.aPeticion({ nombre: '  Dad   hat ', descripcion: '  ', idCategoria: 1 }))
      .toEqual({ nombre: 'Dad hat', descripcion: null, id_categoria: 1 })
  })
})
