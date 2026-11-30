import { afterEach, describe, expect, it, vi } from 'vitest'
import { HttpClient } from '@infraestructura/http/HttpClient'
import { SesionModel } from '../aplicacion/SesionModel'
import type { IAutenticacionService } from '../dominio/puertos/IAutenticacionService'
import { UsuarioHttpService } from './UsuarioHttpService'

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const usuario = () => json({ user_id: 'a1b2', email: 'ana@correo.mx', nombre: 'Ana', apellidos: 'Torres', tipo_usuario: 'cliente' })
const sinSesion = () => json({ error: 'TOKEN_INVALIDO', message: 'No se encontró sesión activa' }, 401)
const renovada = () => new Response(null, { status: 204 })

/**
 * Backend falso: GET /api/auth/yo responde lo que toque en cada llamada y POST /api/auth/refresh
 * lo que se indique. Devuelve el cliente HTTP real, las llamadas hechas y el aviso de «sesión expirada».
 */
function backend(respuestasYo: Array<() => Response>, refresh: () => Response | Promise<Response> = sinSesion) {
  const llamadas: string[] = []
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const ruta = new URL(url, 'http://localhost').pathname
    llamadas.push(`${init?.method ?? 'GET'} ${ruta}`)
    expect(init?.credentials).toBe('include')
    if (ruta === '/api/auth/refresh') return refresh()
    const siguiente = respuestasYo.shift()
    if (!siguiente) throw new Error(`Llamada de más a ${ruta}`)
    return siguiente()
  }))
  const http = new HttpClient()
  const expirar = vi.fn()
  http.configurarCallbackExpiracion(expirar)
  return { http, llamadas, expirar }
}

afterEach(() => vi.unstubAllGlobals())

describe('Usuario actual (GET /api/auth/yo) con renovación de sesión', () => {
  it('con la sesión vigente no renueva nada', async () => {
    const { http, llamadas } = backend([usuario])
    await expect(new UsuarioHttpService(http).obtenerUsuarioActual()).resolves.toMatchObject({ email: 'ana@correo.mx', tipoUsuario: 'CLIENTE' })
    expect(llamadas).toEqual(['GET /api/auth/yo'])
  })

  it('acceso vencido y renovación vigente: renueva la sesión y vuelve a pedir el usuario', async () => {
    const { http, llamadas, expirar } = backend([sinSesion, usuario], renovada)
    await expect(new UsuarioHttpService(http).obtenerUsuarioActual()).resolves.toMatchObject({ userId: 'a1b2', nombre: 'Ana', tipoUsuario: 'CLIENTE' })
    expect(llamadas).toEqual(['GET /api/auth/yo', 'POST /api/auth/refresh', 'GET /api/auth/yo'])
    expect(expirar).not.toHaveBeenCalled()
  })

  it('visitante sin sesión: un solo intento de renovar, sigue el 401 y no avisa «sesión expirada»', async () => {
    const { http, llamadas, expirar } = backend([sinSesion])
    await expect(new UsuarioHttpService(http).obtenerUsuarioActual()).rejects.toMatchObject({ statusHTTP: 401, message: 'No se encontró sesión activa' })
    expect(llamadas).toEqual(['GET /api/auth/yo', 'POST /api/auth/refresh'])
    expect(expirar).not.toHaveBeenCalled()
  })

  it('si tras renovar sigue respondiendo 401 no entra en bucle', async () => {
    const { http, llamadas } = backend([sinSesion, sinSesion], renovada)
    await expect(new UsuarioHttpService(http).obtenerUsuarioActual()).rejects.toMatchObject({ statusHTTP: 401 })
    expect(llamadas).toEqual(['GET /api/auth/yo', 'POST /api/auth/refresh', 'GET /api/auth/yo'])
  })

  it('un fallo que no es 401 (servidor caído) no intenta renovar', async () => {
    const { http, llamadas } = backend([() => json({ error: 'ERROR_INTERNO', message: 'Ha ocurrido un error interno.' }, 500)])
    await expect(new UsuarioHttpService(http).obtenerUsuarioActual()).rejects.toMatchObject({ statusHTTP: 500 })
    expect(llamadas).toEqual(['GET /api/auth/yo'])
  })

  it('dos verificaciones a la vez comparten una sola renovación', async () => {
    // La renovación tarda: la segunda verificación llega mientras la primera sigue en curso.
    const renovacionLenta = () => new Promise<Response>((resolver) => setTimeout(() => resolver(renovada()), 30))
    const { http, llamadas } = backend([sinSesion, sinSesion, usuario, usuario], renovacionLenta)
    const servicio = new UsuarioHttpService(http)
    const [a, b] = await Promise.all([servicio.obtenerUsuarioActual(), servicio.obtenerUsuarioActual()])
    expect(a.email).toBe('ana@correo.mx')
    expect(b.email).toBe('ana@correo.mx')
    expect(llamadas.filter((llamada) => llamada === 'POST /api/auth/refresh')).toHaveLength(1)
  })
})

describe('Sesión al cargar la página', () => {
  const autenticacion = {} as IAutenticacionService

  it('recargar con el acceso vencido conserva la sesión', async () => {
    const { http } = backend([sinSesion, usuario], renovada)
    const sesion = new SesionModel(autenticacion, new UsuarioHttpService(http))
    expect(sesion.obtenerEstado().estado).toBe('cargando')
    await vi.waitFor(() => expect(sesion.obtenerEstado().estado).toBe('autenticado'))
    expect(sesion.obtenerEstado().usuario).toMatchObject({ nombre: 'Ana Torres', correo: 'ana@correo.mx', rol: 'CLIENTE' })
  })

  it('un visitante queda como anónimo', async () => {
    const { http } = backend([sinSesion])
    const sesion = new SesionModel(autenticacion, new UsuarioHttpService(http))
    await vi.waitFor(() => expect(sesion.obtenerEstado().estado).toBe('anonimo'))
    expect(sesion.obtenerEstado().usuario).toBeNull()
  })
})
