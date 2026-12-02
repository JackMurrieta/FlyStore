import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { ErrorApi } from '@infraestructura/http/ErrorApi'
import * as endpoints from '@infraestructura/http/endpoints'
import RegistroVista from './RegistroVista'

// La vista usa el servicio HTTP real sobre un cliente falso: así se prueba también lo que viaja al backend.
const { post, establecerUsuarioAutenticado, refrescarUsuario, estadoSesion } = vi.hoisted(() => ({
  post: vi.fn(), establecerUsuarioAutenticado: vi.fn(), refrescarUsuario: vi.fn(), estadoSesion: { estado: 'anonimo' },
}))
vi.mock('@app/contenedor', async () => {
  const { AutenticacionHttpService } = await import('../../infraestructura/AutenticacionHttpService')
  return {
    contenedor: {
      autenticacionService: new AutenticacionHttpService({ post } as never),
      sesionModel: { establecerUsuarioAutenticado, iniciarConGoogle: vi.fn(), refrescarUsuario, obtenerEstado: () => estadoSesion },
    },
  }
})

const cuentaCreada = { user_id: 'a1b2', email: 'ana@correo.mx', nombre: 'Ana', apellidos: 'Torres López', tipo_usuario: 'cliente' }

function Ubicacion() {
  const { pathname, search } = useLocation()
  return <output data-testid="ubicacion">{pathname + search}</output>
}

function abrir(ruta = '/registro') {
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/registro" element={<RegistroVista />} />
        <Route path="*" element={<Ubicacion />} />
      </Routes>
    </MemoryRouter>
  )
  return userEvent.setup()
}

async function llenar(user: ReturnType<typeof userEvent.setup>, nombre = 'Ana Torres López') {
  await user.type(screen.getByPlaceholderText('Nombre completo'), nombre)
  await user.type(screen.getByPlaceholderText('Teléfono'), '6441234567')
  await user.type(screen.getByPlaceholderText('Correo electrónico'), 'ana@correo.mx')
  await user.type(screen.getByPlaceholderText('Contraseña'), 'Secreta123!')
}

const crearCuenta = () => screen.getByRole('button', { name: /crear cuenta/i })

beforeEach(() => {
  post.mockReset()
  establecerUsuarioAutenticado.mockReset()
  refrescarUsuario.mockReset()
  estadoSesion.estado = 'anonimo'
})

describe('Registro por correo', () => {
  it('crea la cuenta, abre la sesión y regresa a donde estaba la persona', async () => {
    post.mockResolvedValue(cuentaCreada)
    const user = abrir('/registro?redirigir=%2Fproducto%2F81')
    await llenar(user)
    await user.click(crearCuenta())

    await waitFor(() => expect(screen.getByTestId('ubicacion')).toHaveTextContent('/producto/81'))
    expect(establecerUsuarioAutenticado).toHaveBeenCalledWith(expect.objectContaining({ email: 'ana@correo.mx', tipoUsuario: 'CLIENTE' }))
    expect(post).toHaveBeenCalledTimes(1)
  })

  it('sin ruta de regreso va al inicio', async () => {
    post.mockResolvedValue(cuentaCreada)
    const user = abrir()
    await llenar(user)
    await user.click(crearCuenta())
    await waitFor(() => expect(screen.getByTestId('ubicacion').textContent).toBe('/'))
  })

  it('envía el tipo de cliente elegido con el nombre que espera el backend (tipo_cliente)', async () => {
    post.mockResolvedValue(cuentaCreada)
    const user = abrir()
    await llenar(user, '  Ana   Torres López ')
    await user.click(screen.getByRole('radio', { name: /Mayoreo/ }))
    await user.click(crearCuenta())

    await waitFor(() => expect(post).toHaveBeenCalledTimes(1))
    const [url, cuerpo] = post.mock.calls[0] as [string, Record<string, unknown>]
    expect(url).toBe(endpoints.auth.registro())
    expect(cuerpo).toEqual({
      email: 'ana@correo.mx', password: 'Secreta123!', nombre: 'Ana', apellidos: 'Torres López',
      telefono: '6441234567', tipo_cliente: 'MAYOREO',
    })
  })

  it('sin elegir tipo de cliente se registra como BASE', async () => {
    post.mockResolvedValue(cuentaCreada)
    const user = abrir()
    await llenar(user)
    await user.click(crearCuenta())
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1))
    expect((post.mock.calls[0] as [string, Record<string, unknown>])[1]).toMatchObject({ tipo_cliente: 'BASE' })
  })

  it('pide nombre y apellido antes de enviar; al corregirlo sí crea la cuenta', async () => {
    post.mockResolvedValue(cuentaCreada)
    const user = abrir()
    await llenar(user, 'Juan')
    await user.click(crearCuenta())

    expect(await screen.findByText('Escribe tu nombre y al menos un apellido.')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Nombre completo')).toHaveAttribute('aria-invalid', 'true')
    expect(post).not.toHaveBeenCalled()

    await user.type(screen.getByPlaceholderText('Nombre completo'), ' Pérez')
    expect(screen.queryByText('Escribe tu nombre y al menos un apellido.')).not.toBeInTheDocument()
    await user.click(crearCuenta())
    await waitFor(() => expect(screen.getByTestId('ubicacion').textContent).toBe('/'))
    expect((post.mock.calls[0] as [string, Record<string, unknown>])[1]).toMatchObject({ nombre: 'Juan', apellidos: 'Pérez' })
  })

  it('si el backend la rechaza muestra el motivo, conserva lo escrito y suelta el botón', async () => {
    post.mockRejectedValue(new ErrorApi('El email ya está registrado', 'NEGOCIO', 'EMAIL_YA_REGISTRADO', undefined, 409))
    const user = abrir()
    await llenar(user)
    await user.click(crearCuenta())

    expect(await screen.findByText('El email ya está registrado')).toBeInTheDocument()
    expect(crearCuenta()).toBeEnabled()
    expect(screen.getByPlaceholderText('Correo electrónico')).toHaveValue('ana@correo.mx')
    expect(establecerUsuarioAutenticado).not.toHaveBeenCalled()
    expect(screen.queryByTestId('ubicacion')).not.toBeInTheDocument()
  })

  it('si Supabase pide confirmar el correo muestra «Revisa tu correo» con el botón de su proveedor', async () => {
    post.mockResolvedValue({ mensaje: 'Te enviamos un correo de verificación.', email: 'ana@gmail.com', verificacion_requerida: true })
    const user = abrir('/registro?redirigir=%2Fproducto%2F81')
    await llenar(user)
    await user.click(crearCuenta())

    expect(await screen.findByRole('heading', { name: 'Revisa tu correo' })).toBeInTheDocument()
    expect(screen.getByText('ana@gmail.com')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Abrir Gmail/ })).toHaveAttribute('href', 'https://mail.google.com/mail/u/0/#inbox')
    expect(screen.getByRole('button', { name: /Reenviar en \d+ s/ })).toBeDisabled()
    expect(establecerUsuarioAutenticado).not.toHaveBeenCalled()
    expect(screen.queryByTestId('ubicacion')).not.toBeInTheDocument()
  })

  it('al confirmar en otra pestaña continúa solo con la sesión abierta', async () => {
    post.mockResolvedValue({ mensaje: 'Revisa tu correo', email: 'ana@correo.mx', verificacion_requerida: true })
    refrescarUsuario.mockImplementation(async () => { estadoSesion.estado = 'autenticado' })
    const user = abrir('/registro?redirigir=%2Fproducto%2F81')
    await llenar(user)
    await user.click(crearCuenta())
    await screen.findByRole('heading', { name: 'Revisa tu correo' })

    window.dispatchEvent(new StorageEvent('storage', { key: 'fly:cuenta-confirmada', newValue: String(Date.now()) }))
    expect(await screen.findByRole('heading', { name: '¡Cuenta confirmada!' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByTestId('ubicacion')).toHaveTextContent('/producto/81'), { timeout: 3000 })
  })

  it('no envía una contraseña que no cumple la regla de Supabase', async () => {
    const user = abrir()
    await user.type(screen.getByPlaceholderText('Nombre completo'), 'Ana Torres')
    await user.type(screen.getByPlaceholderText('Teléfono'), '6441234567')
    await user.type(screen.getByPlaceholderText('Correo electrónico'), 'ana@correo.mx')
    await user.type(screen.getByPlaceholderText('Contraseña'), 'secreta123')
    expect(screen.getByRole('meter', { name: 'Seguridad de la contraseña' })).toHaveAttribute('aria-valuenow', '3')
    await user.click(crearCuenta())
    expect(await screen.findByText('Le falta: una letra mayúscula, un símbolo')).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })
})
