/**
 * Puerto: Servicio de autenticación tradicional (email + password)
 * Implementado por AutenticacionHttpService
 */

import type { LoginTs } from '../LoginTs'
import type { RegistroTs, ResultadoRegistroTs } from '../RegistroTs'
import type { AccesoTs } from '../AccesoTs'
import type { ConfirmacionCuentaTs } from '../ConfirmacionCuentaTs'

export interface IAutenticacionService {
  /**
   * Login con email y contraseña
   * El token JWT se guarda automáticamente en cookie HttpOnly
   */
  login(credenciales: LoginTs): Promise<AccesoTs>

  /**
   * Registra un nuevo usuario. Si la cuenta no pide confirmar el correo, la sesión queda en
   * cookies HttpOnly; si lo pide, devuelve a qué correo se envió el enlace.
   */
  registro(datos: RegistroTs): Promise<ResultadoRegistroTs>

  /** «No me llegó el correo»: reenvía el enlace de confirmación. Devuelve el mensaje para mostrar. */
  reenviarConfirmacion(correo: string): Promise<string>

  /**
   * Cierra sesión del usuario actual
   * Elimina la cookie HttpOnly del backend
   */
  logout(): Promise<void>

  /** «Olvidé mi contraseña»: envía el enlace por correo. Devuelve el mensaje para mostrar. */
  recuperarContrasena(correo: string): Promise<string>

  /** Confirma un enlace de correo (token_hash) y abre la sesión si corresponde. */
  confirmarCuenta(tokenHash: string, tipo: string): Promise<ConfirmacionCuentaTs>

  /** Guarda la nueva contraseña con la sesión abierta por el enlace de recuperación. */
  restablecerContrasena(nueva: string): Promise<void>
}
