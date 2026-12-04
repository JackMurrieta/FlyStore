import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ISubcategoriasAdminService } from '../../dominio/puertos/ISubcategoriasAdminService'
import { SubcategoriasAdminModel } from '../../aplicacion/SubcategoriasAdminModel'
import SubcategoriasAdminVista from './SubcategoriasAdminVista'

const prueba = vi.hoisted(() => ({ modelo: null as unknown }))
vi.mock('@app/contenedor', () => ({ contenedor: { modelosAdmin: { get subcategorias() { return prueba.modelo } } } }))

describe('Subcategorías (panel)', () => {
  it('agrega una subcategoría desde el bloque de su línea y no deja borrar las que tienen productos', async () => {
    const api: ISubcategoriasAdminService = {
      listar: vi.fn(async () => [
        { id: 1, nombre: 'Caps', subcategorias: [{ id: 5, nombre: 'Snapback', descripcion: 'Visera plana', idCategoria: 1, categoria: 'Caps', productos: 3 }] },
        { id: 2, nombre: 'Essence', subcategorias: [] },
      ]),
      crear: vi.fn(async (b) => ({ id: 9, nombre: b.nombre, descripcion: null, idCategoria: 2, categoria: 'Essence', productos: 0 })),
      editar: vi.fn(), eliminar: vi.fn(),
    }
    prueba.modelo = new SubcategoriasAdminModel(api)
    const user = userEvent.setup()
    render(<MemoryRouter><SubcategoriasAdminVista /></MemoryRouter>)

    const caps = await screen.findByRole('region', { name: 'Caps' })
    expect(within(caps).queryByRole('button', { name: 'Eliminar Snapback' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Agregar subcategoría a Essence' }))
    expect(screen.getByLabelText('Línea')).toHaveValue('2')
    await user.type(screen.getByLabelText('Nombre'), 'Hoodies')
    await user.click(screen.getByRole('button', { name: 'Agregar subcategoría' }))

    await waitFor(() => expect(api.crear).toHaveBeenCalledWith({ nombre: 'Hoodies', descripcion: '', idCategoria: 2 }))
    const essence = screen.getByRole('region', { name: 'Essence' })
    expect(await within(essence).findByText('Hoodies')).toBeInTheDocument()
    expect(within(essence).getByRole('button', { name: 'Eliminar Hoodies' })).toBeInTheDocument()
  })

  it('con productos la línea queda fija en el formulario', async () => {
    const api: ISubcategoriasAdminService = {
      listar: vi.fn(async () => [
        { id: 1, nombre: 'Caps', subcategorias: [{ id: 5, nombre: 'Snapback', descripcion: null, idCategoria: 1, categoria: 'Caps', productos: 3 }] },
      ]),
      crear: vi.fn(), editar: vi.fn(), eliminar: vi.fn(),
    }
    prueba.modelo = new SubcategoriasAdminModel(api)
    const user = userEvent.setup()
    render(<MemoryRouter><SubcategoriasAdminVista /></MemoryRouter>)

    await user.click(await screen.findByRole('button', { name: 'Editar Snapback' }))
    expect(screen.getByLabelText('Línea')).toBeDisabled()
    expect(screen.getByText(/no puede cambiar de línea/)).toBeInTheDocument()
  })
})
