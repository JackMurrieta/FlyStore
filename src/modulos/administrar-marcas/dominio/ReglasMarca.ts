/**
 * Reglas del formulario de marcas (las mismas que valida el backend, para avisar antes de enviar).
 */

import { revisarImagen } from '@compartido/reglas/imagen'
import type { BorradorMarcaTs, MarcaAdminTs } from './MarcaAdminTs'

export const MAX_NOMBRE_MARCA = 60

export interface ErroresMarca {
  readonly nombre?: string
  readonly logo?: string
}

/** Nombre sin espacios repetidos, como lo guarda el backend. */
export function limpiarNombre(nombre: string): string {
  return nombre.trim().replace(/\s+/g, ' ')
}

export function validarMarca(borrador: BorradorMarcaTs, otras: readonly MarcaAdminTs[], idActual: number | null): ErroresMarca {
  const nombre = limpiarNombre(borrador.nombre)
  const errores: { nombre?: string; logo?: string } = {}
  if (!nombre) errores.nombre = 'Escribe el nombre de la marca'
  else if (nombre.length > MAX_NOMBRE_MARCA) errores.nombre = `Máximo ${MAX_NOMBRE_MARCA} caracteres`
  else if (otras.some((m) => m.id !== idActual && m.nombre.toLowerCase() === nombre.toLowerCase()))
    errores.nombre = 'Ya existe una marca con ese nombre'
  if (borrador.logo) {
    const problema = revisarImagen(borrador.logo)
    if (problema) errores.logo = problema
  }
  return errores
}

export function sinErrores(errores: object): boolean {
  return Object.values(errores).every((valor) => !valor)
}

/** Activas primero y luego por nombre. */
export function ordenarMarcas(marcas: readonly MarcaAdminTs[]): MarcaAdminTs[] {
  return [...marcas].sort((a, b) => Number(b.activa) - Number(a.activa) || a.nombre.localeCompare(b.nombre, 'es'))
}
