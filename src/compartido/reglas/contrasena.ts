/**
 * Reglas para contraseñas nuevas (registro, cambiar en Mi perfil, restablecer desde el correo e
 * invitación de empleado). Son las mismas que exige Supabase Auth y que valida el backend
 * (ReglasContrasena.java): 8 a 72 caracteres con minúscula, mayúscula, número y símbolo.
 */

export const MINIMO_CONTRASENA = 8
export const MAXIMO_CONTRASENA = 72

/** Símbolos que Supabase acepta como «símbolo». */
const SIMBOLO = /[!@#$%^&*()_+\-=[\]{};'\\:"|<>?,./`~]/

export interface RequisitoContrasena {
  readonly clave: 'largo' | 'minuscula' | 'mayuscula' | 'numero' | 'simbolo'
  readonly texto: string
  readonly cumple: (contrasena: string) => boolean
}

export const REQUISITOS_CONTRASENA: readonly RequisitoContrasena[] = [
  { clave: 'largo', texto: `Al menos ${MINIMO_CONTRASENA} caracteres`, cumple: (c) => c.length >= MINIMO_CONTRASENA },
  { clave: 'minuscula', texto: 'Una letra minúscula', cumple: (c) => /[a-z]/.test(c) },
  { clave: 'mayuscula', texto: 'Una letra mayúscula', cumple: (c) => /[A-Z]/.test(c) },
  { clave: 'numero', texto: 'Un número', cumple: (c) => /\d/.test(c) },
  { clave: 'simbolo', texto: 'Un símbolo, como ! @ # $ % -', cumple: (c) => SIMBOLO.test(c) },
]

export type NivelContrasena = 'vacia' | 'debil' | 'media' | 'fuerte'

export interface EvaluacionContrasena {
  readonly nivel: NivelContrasena
  /** Requisitos cumplidos (0 a 5). */
  readonly cumplidos: number
  readonly total: number
  readonly faltan: readonly RequisitoContrasena[]
  /** Cumple todo y no pasa del máximo: se puede enviar. */
  readonly valida: boolean
}

/**
 * Rojo (débil) con 2 o menos requisitos, amarillo (media) con 3 o 4 y verde (fuerte) solo
 * cuando se cumplen los 5.
 */
export function evaluarContrasena(contrasena: string): EvaluacionContrasena {
  const faltan = REQUISITOS_CONTRASENA.filter((r) => !r.cumple(contrasena))
  const cumplidos = REQUISITOS_CONTRASENA.length - faltan.length
  const nivel: NivelContrasena = !contrasena ? 'vacia' : faltan.length === 0 ? 'fuerte' : cumplidos >= 3 ? 'media' : 'debil'
  return {
    nivel,
    cumplidos,
    total: REQUISITOS_CONTRASENA.length,
    faltan,
    valida: faltan.length === 0 && contrasena.length <= MAXIMO_CONTRASENA,
  }
}

/** Mensaje del primer requisito que falta; null si la contraseña es válida. */
export function errorContrasenaNueva(contrasena: string): string | null {
  if (!contrasena) return 'Escribe una contraseña'
  if (contrasena.length > MAXIMO_CONTRASENA) return `Usa máximo ${MAXIMO_CONTRASENA} caracteres`
  const { faltan } = evaluarContrasena(contrasena)
  if (faltan.length === 0) return null
  return `Le falta: ${faltan.map((r) => r.texto.toLowerCase().replace(/, como .*/, '')).join(', ')}`
}

export interface ErroresContrasena {
  readonly actual?: string
  readonly nueva?: string
  readonly confirmacion?: string
}

/** `actual` es null cuando no se pide (restablecer desde el enlace del correo). */
export function validarContrasena(actual: string | null, nueva: string, confirmacion: string): ErroresContrasena {
  const errores: { -readonly [K in keyof ErroresContrasena]: ErroresContrasena[K] } = {}
  if (actual !== null && !actual) errores.actual = 'Escribe tu contraseña actual'
  const errorNueva = errorContrasenaNueva(nueva)
  if (errorNueva) errores.nueva = errorNueva
  else if (actual && nueva === actual) errores.nueva = 'Debe ser distinta de la actual'
  if (!errores.nueva && confirmacion !== nueva) errores.confirmacion = 'Las contraseñas no coinciden'
  return errores
}
