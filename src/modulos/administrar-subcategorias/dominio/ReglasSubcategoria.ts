/**
 * Reglas del formulario de subcategorías (las mismas que valida el backend, para avisar antes de enviar).
 */

import type { BorradorSubcategoriaTs, LineaSubcategoriasTs, SubcategoriaAdminTs } from './SubcategoriaAdminTs'

export const MAX_NOMBRE_SUBCATEGORIA = 60
export const MAX_DESCRIPCION_SUBCATEGORIA = 300

export interface ErroresSubcategoria {
  readonly nombre?: string
  readonly descripcion?: string
  readonly idCategoria?: string
}

/** Nombre sin espacios repetidos, como lo guarda el backend. */
export function limpiarNombre(nombre: string): string {
  return nombre.trim().replace(/\s+/g, ' ')
}

export function validarSubcategoria(borrador: BorradorSubcategoriaTs, lineas: readonly LineaSubcategoriasTs[],
  actual: SubcategoriaAdminTs | null): ErroresSubcategoria {
  const errores: { nombre?: string; descripcion?: string; idCategoria?: string } = {}
  const linea = lineas.find((l) => l.id === borrador.idCategoria)
  if (borrador.idCategoria === null || !linea) errores.idCategoria = 'Elige la línea'
  else if (actual && actual.productos > 0 && actual.idCategoria !== borrador.idCategoria)
    errores.idCategoria = 'Tiene productos: no puede cambiar de línea'

  const nombre = limpiarNombre(borrador.nombre)
  if (!nombre) errores.nombre = 'Escribe el nombre de la subcategoría'
  else if (nombre.length > MAX_NOMBRE_SUBCATEGORIA) errores.nombre = `Máximo ${MAX_NOMBRE_SUBCATEGORIA} caracteres`
  else if (linea?.subcategorias.some((s) => s.id !== actual?.id && s.nombre.toLowerCase() === nombre.toLowerCase()))
    errores.nombre = `Ya existe en ${linea.nombre}`

  if (borrador.descripcion.trim().length > MAX_DESCRIPCION_SUBCATEGORIA)
    errores.descripcion = `Máximo ${MAX_DESCRIPCION_SUBCATEGORIA} caracteres`
  return errores
}

export function sinErrores(errores: object): boolean {
  return Object.values(errores).every((valor) => !valor)
}

/** Coloca la subcategoría guardada en su línea (y la quita de la anterior), ordenada por nombre. */
export function colocarSubcategoria(lineas: readonly LineaSubcategoriasTs[], guardada: SubcategoriaAdminTs): LineaSubcategoriasTs[] {
  return lineas.map((linea) => {
    const otras = linea.subcategorias.filter((s) => s.id !== guardada.id)
    const subcategorias = linea.id === guardada.idCategoria ? [...otras, guardada] : otras
    return { ...linea, subcategorias: [...subcategorias].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')) }
  })
}
