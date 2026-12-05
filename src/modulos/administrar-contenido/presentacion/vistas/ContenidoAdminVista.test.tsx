import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { TEXTOS_VACIOS, type BannerTs } from '../../dominio/ContenidoAdminTs'
import type { IContenidoAdminService } from '../../dominio/puertos/IContenidoAdminService'
import { ContenidoAdminModel } from '../../aplicacion/ContenidoAdminModel'
import ContenidoAdminVista from './ContenidoAdminVista'

const prueba = vi.hoisted(() => ({ modelo: null as unknown }))
vi.mock('@app/contenedor', () => ({ contenedor: { modelosAdmin: { get contenido() { return prueba.modelo } } } }))

const slide = (id: number, activo = true): BannerTs => ({
  id, ubicacion: 'CARRUSEL', titulo: `Slide ${id}`, subtitulo: '', textoBoton: '', enlace: '', imagenUrl: `/carrusel/carrusel${id}.webp`, imagenMovilUrl: null, orden: id, activo,
})

let api: IContenidoAdminService

beforeEach(() => {
  api = {
    listarBanners: vi.fn(async (u) => (u === 'CARRUSEL' ? [slide(1), slide(2)] : [])),
    crearBanner: vi.fn(), eliminarBanner: vi.fn(),
    editarBanner: vi.fn(async (id, b) => ({ ...slide(id), activo: b.activo })),
    ordenarBanners: vi.fn(), listarSecciones: vi.fn(async () => []), crearSeccion: vi.fn(), editarSeccion: vi.fn(),
    eliminarSeccion: vi.fn(), ordenarSecciones: vi.fn(),
    obtenerTextos: vi.fn(async () => ({ ...TEXTOS_VACIOS, 'contacto.correo': 'hola@fly.mx' })),
    guardarTextos: vi.fn(async (c) => ({ ...TEXTOS_VACIOS, 'contacto.correo': 'hola@fly.mx', ...c })),
    buscarProductos: vi.fn(async () => []),
    listarLineas: vi.fn(async () => []), editarLinea: vi.fn(),
  }
  prueba.modelo = new ContenidoAdminModel(api)
})

const abrir = () => render(<MemoryRouter><ContenidoAdminVista /></MemoryRouter>)

describe('Contenido del sitio (panel)', () => {
  it('lista los slides y ocultar uno lo guarda sin pedir otra foto', async () => {
    const user = userEvent.setup()
    abrir()
    const lista = await screen.findByRole('list')
    expect(within(lista).getAllByRole('listitem')).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'Ocultar slide 1' }))
    expect(api.editarBanner).toHaveBeenCalledWith(1, expect.objectContaining({ activo: false, imagen: null }))
    expect(await screen.findByText('Oculto en la tienda.')).toBeInTheDocument()
  })

  it('un slide nuevo sin foto no se envía', async () => {
    const user = userEvent.setup()
    abrir()
    await user.click(await screen.findByRole('button', { name: 'Agregar slide' }))
    await user.click(screen.getByRole('button', { name: 'Agregar' }))
    expect(await screen.findByText('Sube la foto del slide')).toBeInTheDocument()
    expect(api.crearBanner).not.toHaveBeenCalled()
  })

  it('en Textos y contacto guarda solo lo que cambió', async () => {
    const user = userEvent.setup()
    abrir()
    await user.click(await screen.findByRole('tab', { name: /Textos y contacto/ }))
    await user.type(screen.getByLabelText('WhatsApp de la tienda'), '52 644 123 4567')
    await user.click(screen.getByRole('button', { name: 'Guardar 1 cambio' }))
    expect(api.guardarTextos).toHaveBeenCalledWith({ 'contacto.whatsapp': '52 644 123 4567' })
  })
})
