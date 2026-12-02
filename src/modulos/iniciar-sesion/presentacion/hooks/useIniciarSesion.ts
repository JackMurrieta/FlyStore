/**
 * Hook para la vista de inicio de sesión
 * Patrón ViewModel (MVVM)
 */

import { useState } from 'react'
import type { IAutenticacionService } from '../../dominio/puertos/IAutenticacionService'
import type { SesionModel } from '../../aplicacion/SesionModel'
import type { LoginTs } from '../../dominio/LoginTs'
import type { ErrorApi } from '@infraestructura/http/ErrorApi'
import type { ErrorTs } from '@compartido/tipos/ErrorTs'

interface EstadoIniciarSesion {
  readonly cargando: boolean
  readonly error: ErrorTs | null
  /** El correo existe pero no se ha confirmado: se ofrece reenviar el enlace. */
  readonly sinConfirmar: boolean
}

export function useIniciarSesion(
  autenticacionService: IAutenticacionService,
  sesionModel: SesionModel
) {
  const [estado, setEstado] = useState<EstadoIniciarSesion>({
    cargando: false,
    error: null,
    sinConfirmar: false,
  })
  const [reenvio, setReenvio] = useState<{ enviando: boolean; mensaje: string | null }>({ enviando: false, mensaje: null })

  /**
   * Inicia sesión con email y contraseña
   */
  const login = async (credenciales: LoginTs): Promise<boolean> => {
    setEstado({ cargando: true, error: null, sinConfirmar: false })
    setReenvio({ enviando: false, mensaje: null })

    try {
      const acceso = await autenticacionService.login(credenciales)
      sesionModel.establecerUsuarioAutenticado(acceso)
      setEstado({ cargando: false, error: null, sinConfirmar: false })
      return true
    } catch (error) {
      const errorApi = error as ErrorApi
      setEstado({
        cargando: false,
        error: {
          mensaje: errorApi.message,
          tipo: errorApi.tipo.toLowerCase() as 'validacion' | 'negocio' | 'red' | 'desconocido',
        },
        sinConfirmar: errorApi.codigo === 'EMAIL_NO_CONFIRMADO',
      })
      return false
    }
  }

  /** Reenvía el correo de confirmación a la cuenta que aún no lo confirma. */
  const reenviarConfirmacion = async (correo: string): Promise<void> => {
    setReenvio({ enviando: true, mensaje: null })
    try {
      setReenvio({ enviando: false, mensaje: await autenticacionService.reenviarConfirmacion(correo) })
    } catch (error) {
      setReenvio({ enviando: false, mensaje: error instanceof Error && error.message ? error.message : 'No pudimos reenviar el correo. Intenta en un minuto.' })
    }
  }

  /**
   * Inicia sesión con Google OAuth
   * Redirige al backend, no es async
   */
  const loginConGoogle = (redirigir?: string): void => {
    sesionModel.iniciarConGoogle(redirigir)
  }

  /**
   * Limpia el error
   */
  const limpiarError = (): void => {
    setEstado((prev) => ({ ...prev, error: null }))
  }

  return {
    cargando: estado.cargando,
    error: estado.error,
    sinConfirmar: estado.sinConfirmar,
    reenvio,
    reenviarConfirmacion,
    login,
    loginConGoogle,
    limpiarError,
  }
}
