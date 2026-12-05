import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ICodigosDescuentoService } from '../../dominio/puertos/ICodigosDescuentoService'
import type { CodigoDescuentoTs } from '../../dominio/CodigoDescuentoTs'
import { CodigosDescuentoModel } from '../../aplicacion/CodigosDescuentoModel'
import CodigosDescuentoVista from './CodigosDescuentoVista'

const prueba = vi.hoisted(() => ({ modelo: null as unknown }))
vi.mock('@app/contenedor', () => ({ contenedor: { modelosAdmin: { get codigos() { return prueba.modelo } } } }))

const gorra = { id: 5, clave: 'G-05', nombre: 'Gorra Fly negra', estado: 'PUBLICADO', imagenUrl: null }

describe('Códigos de descuento (panel)', () => {
  it('crea un código con un producto buscado y lo agrega a la lista', async () => {
    const creado: CodigoDescuentoTs = {
      id: 1, codigo: 'BUENFIN', montoPorPieza: 50, fechaInicio: '2026-12-01', fechaFin: null, limiteUsos: null, usos: 0,
      activo: true, fechaCreacion: '2026-12-01', vigencia: 'VIGENTE', productos: [gorra],
    }
    const api: ICodigosDescuentoService = {
      listar: vi.fn(async () => []), crear: vi.fn(async () => creado), editar: vi.fn(), cambiarEstado: vi.fn(),
      buscarProductos: vi.fn(async () => [gorra]),
    }
    prueba.modelo = new CodigosDescuentoModel(api)
    const user = userEvent.setup()
    render(<MemoryRouter><CodigosDescuentoVista /></MemoryRouter>)

    await user.click(await screen.findByRole('button', { name: 'Nuevo código' }))
    await user.type(screen.getByLabelText('Código'), 'buen fin')
    await user.type(screen.getByLabelText('Descuento por pieza (MXN)'), '50')
    await user.type(screen.getByRole('searchbox', { name: /Buscar productos/ }), 'gorra')
    await user.click(await screen.findByRole('button', { name: 'Agregar Gorra Fly negra' }))
    await user.click(screen.getByRole('button', { name: 'Crear código' }))

    await waitFor(() => expect(api.crear).toHaveBeenCalledWith(expect.objectContaining({ codigo: 'BUENFIN', monto: '50', productos: [gorra] })))
    expect(within(await screen.findByRole('list', { name: /códigos de descuento/ })).getByText('BUENFIN')).toBeInTheDocument()
    expect(screen.getByText('Código BUENFIN creado.')).toBeInTheDocument()
  })
})
