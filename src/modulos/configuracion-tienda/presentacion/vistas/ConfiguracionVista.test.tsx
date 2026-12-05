import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { ICuentasBancariasService } from '../../dominio/puertos/ICuentasBancariasService'
import type { CuentaBancariaTs } from '../../dominio/CuentaBancariaTs'
import { CuentasBancariasModel } from '../../aplicacion/CuentasBancariasModel'
import ConfiguracionVista from './ConfiguracionVista'

const prueba = vi.hoisted(() => ({ modelo: null as unknown }))
vi.mock('@app/contenedor', () => ({ contenedor: { modelosAdmin: { get cuentasBancarias() { return prueba.modelo } } } }))

const bbva: CuentaBancariaTs = { id: 1, banco: 'BBVA', titular: 'FLY Store', numeroCuenta: '0123456789', clabe: '012180001234567899', activa: true }

describe('Configuración · cuentas bancarias', () => {
  it('agrega una cuenta con el banco tomado de la CLABE', async () => {
    const creada: CuentaBancariaTs = { ...bbva, activa: true }
    const api: ICuentasBancariasService = {
      listar: vi.fn(async () => []), crear: vi.fn(async () => creada), editar: vi.fn(), eliminar: vi.fn(),
    }
    prueba.modelo = new CuentasBancariasModel(api)
    const user = userEvent.setup()
    render(<MemoryRouter><ConfiguracionVista /></MemoryRouter>)

    await user.click(await screen.findByRole('button', { name: 'Agregar la primera' }))
    await user.type(screen.getByLabelText('CLABE interbancaria'), '0121 8000 1234 5678 99')
    expect(screen.getByLabelText('Banco')).toHaveValue('BBVA')
    await user.type(screen.getByLabelText('Número de cuenta'), '0123456789')
    await user.type(screen.getByLabelText('Titular'), 'FLY Store')
    expect(screen.getByRole('checkbox', { name: /Mostrarla al cliente/ })).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Guardar cuenta' }))

    await waitFor(() => expect(api.crear).toHaveBeenCalledWith(
      { banco: 'BBVA', titular: 'FLY Store', numeroCuenta: '0123456789', clabe: '012180001234567899', activa: true }))
    expect(await screen.findByText('Cuenta agregada. Es la que verán tus clientes al pagar.')).toBeInTheDocument()
    expect(screen.getByText('012 180 00123456789 9')).toBeInTheDocument()
  })

  it('activar otra cuenta deja la anterior inactiva', async () => {
    const banorte: CuentaBancariaTs = { id: 2, banco: 'Banorte', titular: 'FLY Store', numeroCuenta: '1234567890', clabe: '072180001234567897', activa: false }
    const api: ICuentasBancariasService = {
      listar: vi.fn(async () => [bbva, banorte]), crear: vi.fn(), eliminar: vi.fn(),
      editar: vi.fn(async (_id, b) => ({ ...banorte, activa: b.activa })),
    }
    prueba.modelo = new CuentasBancariasModel(api)
    const user = userEvent.setup()
    render(<MemoryRouter><ConfiguracionVista /></MemoryRouter>)

    await user.click(await screen.findByRole('button', { name: 'Activar la cuenta de Banorte' }))
    expect(api.editar).toHaveBeenCalledWith(2, expect.objectContaining({ activa: true }))
    // Una tarjeta por cuenta; la activa queda primero.
    const tarjeta = (indice: number) => {
      const encontrada = within(screen.getByRole('list', { name: /cuentas bancarias/ })).getAllByRole('listitem').at(indice)
      if (!encontrada) throw new Error(`No hay tarjeta ${indice}`)
      return within(encontrada)
    }
    await waitFor(() => expect(tarjeta(0).getByText('Banorte')).toBeInTheDocument())
    expect(tarjeta(0).getByText('Activa')).toBeInTheDocument()
    expect(tarjeta(1).getByText('Inactiva')).toBeInTheDocument()
  })
})
