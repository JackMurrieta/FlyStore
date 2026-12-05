import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ICombosAdminService } from '../../dominio/puertos/ICombosAdminService'
import type { ComboAdminTs, ProductoConVariantesTs } from '../../dominio/ComboAdminTs'
import { agregarPieza, borradorVacio, precioRegular, validarCombo } from '../../dominio/ReglasCombo'
import { CombosAdminModel } from '../../aplicacion/CombosAdminModel'
import CombosAdminVista from './CombosAdminVista'

const prueba = vi.hoisted(() => ({ modelo: null as unknown }))
vi.mock('@app/contenedor', () => ({ contenedor: { modelosAdmin: { get combos() { return prueba.modelo } } } }))

const gorra: ProductoConVariantesTs = {
  id: 1, clave: 'G-1', nombre: 'Gorra 9FORTY', marca: 'New Era', estado: 'PUBLICADO', imagenUrl: null, precioBase: 150,
  variantes: [
    { id: 10, color: 'Rojo', talla: 'Única', existencia: 8, imagenUrl: null },
    { id: 11, color: 'Negro', talla: 'Única', existencia: 0, imagenUrl: null },
  ],
}

function combo(extra: Partial<ComboAdminTs> = {}): ComboAdminTs {
  return {
    id: 500, nombre: 'Kit invierno', descripcion: null, precio: 250, precioRegular: 300, imagenUrl: null, activo: true,
    fechaInicio: null, fechaFin: null, vigencia: 'VIGENTE', pedidos: 0, enVenta: true,
    piezas: agregarPieza([], gorra, gorra.variantes[0]!).map((p) => ({ ...p, cantidad: 2 })), ...extra,
  }
}

function servicio(cambios: Partial<ICombosAdminService> = {}): ICombosAdminService {
  return {
    listar: vi.fn(async () => []), crear: vi.fn(), editar: vi.fn(), darDeBaja: vi.fn(),
    buscarProductos: vi.fn(async () => [{ id: 1, clave: 'G-1', nombre: 'Gorra 9FORTY', estado: 'PUBLICADO', imagenUrl: null }]),
    obtenerProducto: vi.fn(async () => gorra), ...cambios,
  }
}

describe('Reglas del combo', () => {
  it('exige nombre único, precio con centavos, al menos 2 piezas y fechas en orden', () => {
    const base = { ...borradorVacio(), nombre: 'Kit', precio: '250', piezas: agregarPieza([], gorra, gorra.variantes[0]!) }
    expect(validarCombo(base, [], null).piezas).toBe('Un combo lleva al menos 2 piezas')
    const dos = { ...base, piezas: agregarPieza(base.piezas, gorra, gorra.variantes[0]!) }
    expect(dos.piezas[0]?.cantidad).toBe(2) // la misma variante suma
    expect(validarCombo(dos, [], null)).toEqual({})
    expect(precioRegular(dos.piezas)).toBe(300)
    expect(validarCombo({ ...dos, precio: '10.999' }, [], null).precio).toBe('Escribe un precio válido, con hasta 2 decimales')
    expect(validarCombo({ ...dos, nombre: ' kit invierno ' }, [combo()], null).nombre).toBe('Ya existe un combo con ese nombre')
    expect(validarCombo({ ...dos, nombre: 'Kit invierno' }, [combo()], 500)).toEqual({})
    expect(validarCombo({ ...dos, fechaInicio: '2026-12-10', fechaFin: '2026-12-01' }, [], null).fechas)
      .toBe('La fecha de fin no puede ser anterior a la de inicio')
  })
})

describe('Combos (panel)', () => {
  it('arma un combo buscando el producto y eligiendo su color y talla', async () => {
    const api = servicio({ crear: vi.fn(async () => combo()) })
    prueba.modelo = new CombosAdminModel(api)
    const user = userEvent.setup()
    render(<MemoryRouter><CombosAdminVista /></MemoryRouter>)

    await user.click(await screen.findByRole('button', { name: 'Crear el primero' }))
    await user.type(screen.getByLabelText('Nombre'), 'Kit invierno')
    await user.type(screen.getByRole('searchbox', { name: 'Buscar producto para el combo' }), 'gorra')
    await user.click(await screen.findByRole('button', { name: 'Elegir color y talla de Gorra 9FORTY' }))
    await user.click(await screen.findByRole('button', { name: 'Agregar Gorra 9FORTY Rojo' }))
    await user.click(screen.getByRole('button', { name: 'Una pieza más' }))
    await user.type(screen.getByLabelText('Precio del combo (MXN)'), '250')
    expect(screen.getByText(/El cliente ahorra/)).toHaveTextContent('$50.00')
    await user.click(screen.getByRole('button', { name: 'Crear combo' }))

    await waitFor(() => expect(api.crear).toHaveBeenCalledWith(expect.objectContaining({
      nombre: 'Kit invierno', precio: '250', piezas: [expect.objectContaining({ varianteProductoId: 10, cantidad: 2 })],
    })))
    expect(await screen.findByText('Combo «Kit invierno» creado.')).toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: /combos/ })).getByText('Kit invierno')).toBeInTheDocument()
  })

  it('con pedidos registrados la baja solo lo desactiva', async () => {
    const vendido = combo({ pedidos: 2 })
    const api = servicio({
      listar: vi.fn(async () => [vendido]),
      darDeBaja: vi.fn(async () => ({ eliminado: false, mensaje: 'El combo está en 2 pedidos, así que se desactivó en lugar de borrarse.', combo: { ...vendido, activo: false, enVenta: false } })),
    })
    prueba.modelo = new CombosAdminModel(api)
    const user = userEvent.setup()
    render(<MemoryRouter><CombosAdminVista /></MemoryRouter>)

    await user.click(await screen.findByRole('button', { name: 'Dar de baja Kit invierno' }))
    const dialogo = screen.getByRole('dialog')
    expect(dialogo).toHaveTextContent('no se borra: se desactiva')
    await user.click(within(dialogo).getByRole('button', { name: 'Desactivar' }))

    expect(await screen.findByText(/se desactivó en lugar de borrarse/)).toBeInTheDocument()
    expect(screen.getByText('Inactivo')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Activar Kit invierno' })).toBeInTheDocument()
  })
})
