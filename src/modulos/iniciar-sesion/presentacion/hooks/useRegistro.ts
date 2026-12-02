/**
 * Hook para la vista de registro
 * Patrón ViewModel (MVVM)
 *
 * Si Supabase pide confirmar el correo, el registro queda «pendiente»: se muestra «Revisa tu
 * correo», se puede reenviar el enlace y, cuando la persona lo confirma (normalmente en otra
 * pestaña), esta pestaña detecta la sesión y continúa sola.
 */

import { useCallback, useEffect, useState } from 'react'
import type { IAutenticacionService } from '../../dominio/puertos/IAutenticacionService'
import type { SesionModel } from '../../aplicacion/SesionModel'
import type { RegistroTs } from '../../dominio/RegistroTs'
import { ErrorApi } from '@infraestructura/http/ErrorApi'
import type { ErrorTs } from '@compartido/tipos/ErrorTs'
import { escucharCuentaConfirmada } from '@compartido/sesion'

/** Supabase permite reenviar el correo una vez por minuto. */
export const ESPERA_REENVIO_S = 60

export interface RegistroPendiente {
  readonly correo: string
  readonly mensaje: string
}

interface EstadoRegistro {
  readonly cargando: boolean
  readonly error: ErrorTs | null
  readonly exitoso: boolean
  readonly pendiente: RegistroPendiente | null
}

export type ResultadoRegistrar = 'sesion' | 'confirmar' | 'error'

const aErrorTs = (error: unknown, porDefecto: string): ErrorTs => {
  const errorApi = error instanceof ErrorApi ? error : null
  return {
    mensaje: errorApi?.message ?? porDefecto,
    tipo: (errorApi?.tipo ?? 'DESCONOCIDO').toLowerCase() as ErrorTs['tipo'],
  }
}

export function useRegistro(autenticacionService: IAutenticacionService, sesionModel: SesionModel) {
  const [estado, setEstado] = useState<EstadoRegistro>({ cargando: false, error: null, exitoso: false, pendiente: null })
  const [reenvio, setReenvio] = useState<{ enviando: boolean; mensaje: string | null; error: string | null; restante: number }>(
    { enviando: false, mensaje: null, error: null, restante: 0 })
  const [confirmada, setConfirmada] = useState(false)

  /** Registra un nuevo usuario. «confirmar» = se envió el correo y aún no hay sesión. */
  const registrar = async (datos: RegistroTs): Promise<ResultadoRegistrar> => {
    setEstado({ cargando: true, error: null, exitoso: false, pendiente: null })
    try {
      const resultado = await autenticacionService.registro(datos)
      if (resultado.tipo === 'confirmar') {
        setEstado({ cargando: false, error: null, exitoso: true, pendiente: { correo: resultado.correo, mensaje: resultado.mensaje } })
        setReenvio({ enviando: false, mensaje: null, error: null, restante: ESPERA_REENVIO_S })
        return 'confirmar'
      }
      sesionModel.establecerUsuarioAutenticado(resultado.acceso)
      setEstado({ cargando: false, error: null, exitoso: true, pendiente: null })
      return 'sesion'
    } catch (error) {
      // Un fallo que no viene del backend también debe soltar el botón y avisar.
      setEstado({ cargando: false, error: aErrorTs(error, 'No pudimos terminar de crear tu cuenta. Intenta iniciar sesión o vuelve a intentarlo.'), exitoso: false, pendiente: null })
      return 'error'
    }
  }

  /** «No me llegó el correo». */
  const reenviar = async (): Promise<void> => {
    const correo = estado.pendiente?.correo
    if (!correo || reenvio.restante > 0 || reenvio.enviando) return
    setReenvio((r) => ({ ...r, enviando: true, mensaje: null, error: null }))
    try {
      const mensaje = await autenticacionService.reenviarConfirmacion(correo)
      setReenvio({ enviando: false, mensaje, error: null, restante: ESPERA_REENVIO_S })
    } catch (error) {
      setReenvio({ enviando: false, mensaje: null, error: aErrorTs(error, 'No pudimos reenviar el correo. Intenta en un minuto.').mensaje, restante: ESPERA_REENVIO_S })
    }
  }

  // Cuenta regresiva del botón «Reenviar».
  useEffect(() => {
    if (reenvio.restante <= 0) return
    const temporizador = setTimeout(() => setReenvio((r) => ({ ...r, restante: r.restante - 1 })), 1000)
    return () => clearTimeout(temporizador)
  }, [reenvio.restante])

  /** ¿Ya hay sesión? (la abrió el enlace del correo en otra pestaña). */
  const comprobarConfirmacion = useCallback(async (): Promise<boolean> => {
    await sesionModel.refrescarUsuario()
    const autenticado = sesionModel.obtenerEstado().estado === 'autenticado'
    if (autenticado) setConfirmada(true)
    return autenticado
  }, [sesionModel])

  // Mientras espera: aviso de la otra pestaña o regreso a esta pestaña tras confirmar.
  const esperando = estado.pendiente !== null && !confirmada
  useEffect(() => {
    if (!esperando) return
    const dejarDeEscuchar = escucharCuentaConfirmada(() => { void comprobarConfirmacion() })
    const alVolver = () => { if (document.visibilityState === 'visible') void comprobarConfirmacion() }
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      dejarDeEscuchar()
      document.removeEventListener('visibilitychange', alVolver)
    }
  }, [esperando, comprobarConfirmacion])

  /** Volver al formulario para corregir el correo. */
  const cambiarCorreo = (): void => {
    setEstado({ cargando: false, error: null, exitoso: false, pendiente: null })
  }

  /** Registra con Google OAuth (redirige al backend). */
  const registrarConGoogle = (redirigir?: string): void => {
    sesionModel.iniciarConGoogle(redirigir)
  }

  const limpiarError = (): void => {
    setEstado((prev) => ({ ...prev, error: null }))
  }

  return {
    cargando: estado.cargando,
    error: estado.error,
    exitoso: estado.exitoso,
    pendiente: estado.pendiente,
    confirmada,
    reenvio,
    registrar,
    reenviar,
    comprobarConfirmacion,
    cambiarCorreo,
    registrarConGoogle,
    limpiarError,
  }
}
