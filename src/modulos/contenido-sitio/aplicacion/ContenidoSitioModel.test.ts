import { describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import type { IContenidoSitioGateway } from '../dominio/puertos/IContenidoSitioGateway'
import { useContenidoInicio } from '../presentacion/hooks/useContenidoInicio'
import { ContenidoSitioModel } from './ContenidoSitioModel'
import { ContenidoSitioMapper } from './mappers/ContenidoSitioMapper'

const tarjeta = (id: number) => ({ idProducto: id, clave: `C${id}`, nombre: `Gorra ${id}`, marca: 'Fly', subcategoria: 'Planas', imagenUrl: null, precio: null, colores: [] })
const banner = (id: number, cambios: object = {}) => ({
  id, ubicacion: 'CARRUSEL', titulo: `Slide ${id}`, subtitulo: null, texto_boton: 'Ver', enlace: '/categoria/caps', imagen_url: `/carrusel/carrusel${id}.webp`, orden: id, activo: true, ...cambios,
})

describe('Contenido del sitio en la tienda', () => {
  it('descarta slides sin foto, tarjetas sin título y filas sin productos', () => {
    const inicio = ContenidoSitioMapper.aInicioTs({
      carrusel: [banner(1), banner(2, { imagen_url: null })],
      promociones: [banner(3, { ubicacion: 'PROMOCION', titulo: '' }), banner(4, { ubicacion: 'PROMOCION', titulo: 'Envío gratis', subtitulo: 'Desde $500' })],
      secciones: [{ id: 1, titulo: 'Destacados', subtitulo: null, productos: [tarjeta(5)] }, { id: 2, titulo: 'Vacía', subtitulo: null, productos: [] }],
      textos: { 'contacto.whatsapp': '526441234567', 'inicio.lineas.titulo': ' Líneas ' },
    })
    expect(inicio.carrusel.map((s) => s.id)).toEqual([1])
    expect(inicio.promociones).toEqual([{ id: 4, titulo: 'Envío gratis', descripcion: 'Desde $500', enlace: '/categoria/caps' }])
    expect(inicio.filas.map((f) => f.titulo)).toEqual(['Destacados'])
    expect(inicio.filas[0]!.productos[0]!.nombre).toBe('Gorra 5')
    expect(inicio.textos.lineasTitulo).toBe('Líneas')
    expect(inicio.textos.correo).toBe('')
  })

  it('los textos del pie llegan con el inicio y no se piden dos veces', async () => {
    const gateway: IContenidoSitioGateway = {
      obtenerInicio: vi.fn(async () => ContenidoSitioMapper.aInicioTs({ carrusel: [], promociones: [], secciones: [], textos: { 'contacto.ciudad': 'Obregón' } })),
      obtenerTextos: vi.fn(),
    }
    const modelo = new ContenidoSitioModel(gateway)
    const carga = modelo.cargarInicio()
    modelo.cargarTextos()
    await carga
    expect(gateway.obtenerTextos).not.toHaveBeenCalled()
    expect(modelo.obtenerTextos()?.ciudad).toBe('Obregón')
  })

  it('sin backend el inicio usa el carrusel de respaldo', async () => {
    const modelo = new ContenidoSitioModel({ obtenerInicio: vi.fn().mockRejectedValue(new Error('sin red')), obtenerTextos: vi.fn() })
    const { result } = renderHook(() => useContenidoInicio(modelo))
    expect(result.current.cargando).toBe(true)
    await waitFor(() => expect(result.current.cargando).toBe(false))
    expect(result.current.carrusel).toHaveLength(5)
    expect(result.current.carrusel[0]!.imagenUrl).toBe('/carrusel/carrusel1.webp')
    expect(result.current.filas).toEqual([])
  })
})
