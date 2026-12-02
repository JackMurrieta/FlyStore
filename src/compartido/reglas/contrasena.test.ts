import { describe, expect, it } from 'vitest'
import { errorContrasenaNueva, evaluarContrasena } from './contrasena'

describe('Regla de contraseñas (igual que Supabase)', () => {
  it('rojo con 2 o menos requisitos, amarillo con 3 o 4 y verde solo con los 5', () => {
    expect(evaluarContrasena('').nivel).toBe('vacia')
    expect(evaluarContrasena('abc').nivel).toBe('debil')
    expect(evaluarContrasena('abcdefgh1').nivel).toBe('media')
    expect(evaluarContrasena('Abcdefgh1').nivel).toBe('media')
    expect(evaluarContrasena('Abcdefg1!')).toMatchObject({ nivel: 'fuerte', cumplidos: 5, valida: true })
  })

  it('cuenta como símbolo los que acepta Supabase y pone el máximo de 72', () => {
    for (const simbolo of ['-', '_', '.', '`', '~', '"', '\\', '[', ']']) expect(evaluarContrasena(`Abcdefg1${simbolo}`).valida, simbolo).toBe(true)
    expect(evaluarContrasena('Abcdefg1 ').valida).toBe(false)
    expect(errorContrasenaNueva(`Aa1!${'x'.repeat(69)}`)).toBe('Usa máximo 72 caracteres')
    expect(errorContrasenaNueva('Abcdefg1!')).toBeNull()
  })
})
