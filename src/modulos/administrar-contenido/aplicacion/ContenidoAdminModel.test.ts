import { describe, expect, it, vi } from 'vitest'
import { ErrorApi } from '@infraestructura/http/ErrorApi'
import type { IContenidoAdminService } from '../dominio/puertos/IContenidoAdminService'
import { TEXTOS_VACIOS, type BannerTs } from '../dominio/ContenidoAdminTs'
import { ContenidoAdminModel } from './ContenidoAdminModel'

const slide = (id: number, orden: number): BannerTs => ({
  id, ubicacion: 'CARRUSEL', titulo: `Slide ${id}`, subtitulo: '', textoBoton: '', enlace: '', imagenUrl: `/carrusel/${id}.webp`, imagenMovilUrl: null, orden, activo: true,
})

function servicio(cambios: Partial<IContenidoAdminService> = {}): IContenidoAdminService {
  return {
    listarBanners: vi.fn(async (ubicacion) => (ubicacion === 'CARRUSEL' ? [slide(1, 1), slide(2, 2), slide(3, 3)] : [])),
    crearBanner: vi.fn(), editarBanner: vi.fn(), eliminarBanner: vi.fn(),
    ordenarBanners: vi.fn(async (_u: string, ids: readonly number[]) => ids.map((id, i) => slide(id, i + 1))),
    listarSecciones: vi.fn(async () => []), crearSeccion: vi.fn(), editarSeccion: vi.fn(), eliminarSeccion: vi.fn(), ordenarSecciones: vi.fn(),
    obtenerTextos: vi.fn(async () => ({ ...TEXTOS_VACIOS, 'contacto.ciudad': 'Obregón' })),
    guardarTextos: vi.fn(async (c) => ({ ...TEXTOS_VACIOS, 'contacto.ciudad': 'Obregón', ...c })),
    buscarProductos: vi.fn(async () => []),
    listarLineas: vi.fn(async () => [{ id: 2, clave: 'caps', nombre: 'CAPS', titulo: '', descripcion: '', imagenUrl: null, imagenMovilUrl: null }]),
    editarLinea: vi.fn(async (id, b) => ({ id, clave: 'caps', nombre: 'CAPS', titulo: b.titulo, descripcion: b.descripcion, imagenUrl: null, imagenMovilUrl: null })),
    ...cambios,
  }
}

describe('ContenidoAdminModel', () => {
  it('carga las cuatro partes y reordena enviando todos los ids', async () => {
    const api = servicio()
    const modelo = new ContenidoAdminModel(api)
    await modelo.cargar()
    expect(modelo.obtenerEstado().carrusel.map((b) => b.id)).toEqual([1, 2, 3])
    await modelo.moverBanner(modelo.obtenerEstado().carrusel[2]!, -1)
    expect(api.ordenarBanners).toHaveBeenCalledWith('CARRUSEL', [1, 3, 2])
    expect(modelo.obtenerEstado().carrusel.map((b) => b.id)).toEqual([1, 3, 2])
  })

  it('no llama al backend si el slide no es válido', async () => {
    const api = servicio()
    const modelo = new ContenidoAdminModel(api)
    expect(await modelo.guardarBanner('CARRUSEL', null, { titulo: '', subtitulo: '', textoBoton: '', enlace: '', activo: true, imagen: null, imagenMovil: null, quitarImagenMovil: false })).toBe(false)
    expect(api.crearBanner).not.toHaveBeenCalled()
  })

  it('guarda solo los textos que cambiaron y muestra el error del backend', async () => {
    const api = servicio()
    const modelo = new ContenidoAdminModel(api)
    await modelo.cargar()
    await modelo.guardarTextos({ ...modelo.obtenerEstado().textos, 'contacto.whatsapp': '52 644 123 4567' })
    expect(api.guardarTextos).toHaveBeenCalledWith({ 'contacto.whatsapp': '52 644 123 4567' })
    expect(modelo.obtenerEstado().mensaje).toMatch(/Textos guardados/)

    api.guardarTextos = vi.fn().mockRejectedValue(new ErrorApi('Escribe un correo válido', 'VALIDACION', 'DATOS_INVALIDOS', undefined, 400))
    await modelo.guardarTextos({ ...modelo.obtenerEstado().textos, 'contacto.correo': 'a@b.mx' })
    expect(modelo.obtenerEstado().error).toBe('Escribe un correo válido')
  })

  it('guarda la tarjeta de una línea y valida el largo de sus textos', async () => {
    const api = servicio()
    const modelo = new ContenidoAdminModel(api)
    await modelo.cargar()
    const caps = modelo.obtenerEstado().lineas[0]!
    const borrador = { titulo: 'x'.repeat(41), descripcion: '', imagen: null, imagenMovil: null, quitarImagen: false, quitarImagenMovil: false }
    expect(await modelo.guardarLinea(caps, borrador)).toBe(false)
    expect(api.editarLinea).not.toHaveBeenCalled()
    expect(await modelo.guardarLinea(caps, { ...borrador, titulo: 'Gorras', descripcion: 'Snapback y fitted' })).toBe(true)
    expect(modelo.obtenerEstado().lineas[0]).toMatchObject({ titulo: 'Gorras', descripcion: 'Snapback y fitted' })
  })
})
