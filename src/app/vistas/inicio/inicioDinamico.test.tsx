import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { TextosSitioProvider, type ITextosSitio, type TextosTiendaTs } from '@compartido/contenido'
import { SesionProvider, type ISesion } from '@compartido/sesion'
import { Footer } from '@compartido/layout/Footer'
import { HeroSection } from './HeroSection'
import { PromoBanners } from './PromoBanners'
import { CategoryGrid } from './CategoryGrid'

const slide = (id: number, cambios: object = {}) => ({
  id, titulo: `Título ${id}`, subtitulo: `Subtítulo ${id}`, textoBoton: 'Ver gorras', enlace: '/categoria/caps', imagenUrl: `/carrusel/${id}.webp`, imagenMovilUrl: '', ...cambios,
})

describe('Inicio con el contenido que edita el personal', () => {
  it('el carrusel muestra el texto y el botón del slide; con uno solo no hay flechas ni puntos', () => {
    render(<MemoryRouter><HeroSection slides={[slide(1)]} /></MemoryRouter>)
    expect(screen.getByText('Título 1')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver gorras' })).toHaveAttribute('href', '/categoria/caps')
    expect(screen.queryByRole('button', { name: /Ir a imagen/ })).not.toBeInTheDocument()
  })

  it('un enlace https abre en otra pestaña y un slide sin botón no muestra botón', () => {
    render(<MemoryRouter><HeroSection slides={[slide(1, { enlace: 'https://wa.me/52644', textoBoton: 'Escríbenos' }), slide(2, { textoBoton: '' })]} /></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Escríbenos' })).toHaveAttribute('target', '_blank')
    expect(screen.getAllByRole('button', { name: /Ir a imagen/ })).toHaveLength(2)
  })

  it('las tarjetas promocionales enlazan dentro o fuera de la tienda, o no enlazan', () => {
    render(<MemoryRouter><PromoBanners promociones={[
      { id: 1, titulo: 'Envío gratis', descripcion: 'Desde $500', enlace: '/preguntas-frecuentes' },
      { id: 2, titulo: 'WhatsApp', descripcion: '', enlace: 'https://wa.me/52644' },
      { id: 3, titulo: 'Garantía', descripcion: '12 meses', enlace: '' },
    ]} /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /Envío gratis/ })).toHaveAttribute('href', '/preguntas-frecuentes')
    expect(screen.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.queryByRole('link', { name: /Garantía/ })).not.toBeInTheDocument()
  })

  it('el pie usa los textos del sitio y oculta lo que esté vacío', () => {
    const textos: TextosTiendaTs = { lineasTitulo: '', lineasSubtitulo: '', descripcion: 'Gorras en Obregón', correo: '', whatsapp: '526441234567', ciudad: 'Cd. Obregón' }
    const fuente: ITextosSitio = { suscribir: () => () => {}, obtenerTextos: () => textos, cargarTextos: () => {} }
    const anonimo = { estado: 'anonimo', usuario: null } as const
    const sesion: ISesion = { obtenerEstado: () => anonimo, suscribir: () => () => {}, iniciarConGoogle: async () => {}, cerrarSesion: async () => {} }
    render(<MemoryRouter><SesionProvider sesion={sesion}><TextosSitioProvider textos={fuente}><Footer /></TextosSitioProvider></SesionProvider></MemoryRouter>)
    const pie = screen.getByRole('contentinfo')
    expect(within(pie).getByText('Gorras en Obregón')).toBeInTheDocument()
    expect(within(pie).getByRole('link', { name: /WhatsApp/ }).getAttribute('href')).toMatch(/^https:\/\/wa\.me\/526441234567\?text=/)
    expect(within(pie).queryByRole('link', { name: /@/ })).not.toBeInTheDocument()
    expect(within(pie).getByText('Cd. Obregón')).toBeInTheDocument()
  })

  it('las tarjetas de las líneas usan lo que configuró el personal y lo de siempre en lo vacío', () => {
    const { container } = render(<MemoryRouter><CategoryGrid titulo="Líneas" subtitulo="" lineas={[
      { clave: 'caps', titulo: 'Gorras de colección', descripcion: 'Snapback y fitted', imagenUrl: 'https://cdn/caps.webp', imagenMovilUrl: 'https://cdn/caps-movil.webp' },
      { clave: 'essence', titulo: '', descripcion: '', imagenUrl: '', imagenMovilUrl: '' },
    ]} /></MemoryRouter>)
    expect(screen.getByRole('link', { name: /Gorras de colección/ })).toHaveAttribute('href', '/categoria/caps')
    expect(screen.getByText('Snapback y fitted')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Perfumes/ })).toBeInTheDocument()
    const imagenes = container.querySelectorAll<HTMLElement>('[data-movil]')
    expect(imagenes).toHaveLength(4)
    expect(imagenes[0]!.dataset.movil).toBe('propia')
    expect(imagenes[0]!.style.getPropertyValue('--fly-imagen-movil')).toContain('caps-movil.webp')
    expect(imagenes[1]!.dataset.movil).toBe('completa')
  })
})
