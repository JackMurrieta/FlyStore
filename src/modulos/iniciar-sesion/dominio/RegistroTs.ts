/**
 * Tipo de dominio para datos de registro
 */

import type { TipoCliente } from '../aplicacion/dto/RegistroDTO'
import type { AccesoTs } from './AccesoTs'

export interface RegistroTs {
  readonly email: string
  readonly password: string
  readonly nombre: string
  readonly apellidos: string
  readonly telefono: string
  readonly tipo_usuario?: TipoCliente
}

/**
 * Lo que pasa al crear la cuenta: si Supabase pide confirmar el correo no hay sesión todavía;
 * el usuario recibe un enlace y la sesión se abre al confirmarlo.
 */
export type ResultadoRegistroTs =
  | { readonly tipo: 'sesion'; readonly acceso: AccesoTs }
  | { readonly tipo: 'confirmar'; readonly correo: string; readonly mensaje: string }
