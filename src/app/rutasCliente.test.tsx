import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { SesionProvider, type EstadoSesionTs, type ISesion, type RolTs } from '@compartido/sesion'
import { Rutas } from './rutas'

// Solo interesa la guarda de las rutas: cada pantalla se sustituye por un texto.
vi.mock('./contenedor', () => ({ contenedor: { modelosCatalogo: {}, modelosVenta: {}, modelosPerfil: {}, modelosPanel: {} } }))
vi.mock('@modulos/gestionar-venta', () => ({
  GestionarVenta: () => <p>Carrito del cliente</p>,
  MisPedidos: () => <p>Pedidos del cliente</p>,
}))
vi.mock('@modulos/iniciar-sesion', () => ({ IniciarSesionVista: () => <p>Inicio de sesión requerido</p> }))
vi.mock('./vistas/InicioVista', () => ({ default: () => <p>Inicio público</p> }))

function abrir(ruta: string, rol: RolTs | null) {
  const estado: EstadoSesionTs = rol
    ? { estado: 'autenticado', usuario: { id: 1, nombre: 'Ana Torres', correo: 'ana@correo.mx', telefono: null, rol, perfilCompleto: true, iniciales: 'AT' } }
    : { estado: 'anonimo', usuario: null }
  const sesion: ISesion = { obtenerEstado: () => estado, suscribir: () => () => {}, iniciarConGoogle: vi.fn(), cerrarSesion: vi.fn() }
  render(<MemoryRouter initialEntries={[ruta]}><SesionProvider sesion={sesion}><Rutas /></SesionProvider></MemoryRouter>)
}

describe('Carrito y «Mis pedidos» son solo de clientes', () => {
  it.each([
    ['/carrito', 'Carrito del cliente'],
    ['/carrito/entrega', 'Carrito del cliente'],
    ['/mis-pedidos', 'Pedidos del cliente'],
  ])('el cliente entra a %s', async (ruta, pantalla) => {
    abrir(ruta, 'CLIENTE')
    expect(await screen.findByText(pantalla)).toBeInTheDocument()
  })

  it.each([
    ['ADMIN', '/carrito'], ['ADMIN', '/carrito/pago'], ['ADMIN', '/mis-pedidos'],
    ['EMPLEADO', '/carrito'], ['EMPLEADO', '/mis-pedidos'],
  ] as const)('%s en %s regresa al inicio sin cargar la pantalla', async (rol, ruta) => {
    abrir(ruta, rol)
    expect(await screen.findByText('Inicio público')).toBeInTheDocument()
    expect(screen.queryByText(/del cliente/)).not.toBeInTheDocument()
  })

  it.each(['/carrito', '/mis-pedidos'])('sin sesión, %s pide iniciar sesión', async (ruta) => {
    abrir(ruta, null)
    expect(await screen.findByText('Inicio de sesión requerido')).toBeInTheDocument()
  })
})
