/**
 * Reglas del formulario de combos (las mismas que valida el backend, para avisar antes de enviar).
 */

import type { BorradorComboTs, ComboAdminTs, PiezaComboAdminTs, ProductoConVariantesTs, VarianteOpcionTs } from './ComboAdminTs'

export const MAX_NOMBRE_COMBO = 120
export const MAX_DESCRIPCION_COMBO = 500
export const MAX_PIEZAS_DISTINTAS = 20
export const MAX_CANTIDAD_PIEZA = 99
const MAX_PRECIO = 999999.99

export interface ErroresCombo {
  readonly nombre?: string
  readonly descripcion?: string
  readonly precio?: string
  readonly fechas?: string
  readonly piezas?: string
}

export function limpiarNombre(nombre: string): string {
  return nombre.trim().replace(/\s+/g, ' ')
}

/** Precio escrito → número, o null si no es un precio válido con hasta 2 decimales. */
export function leerPrecio(texto: string): number | null {
  const limpio = texto.trim().replace(/[$,\s]/g, '')
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null
  return Number(limpio)
}

export function totalPiezas(piezas: readonly PiezaComboAdminTs[]): number {
  return piezas.reduce((suma, pieza) => suma + pieza.cantidad, 0)
}

/** Suma de precios BASE de las piezas (cantidad incluida). */
export function precioRegular(piezas: readonly PiezaComboAdminTs[]): number {
  return Math.round(piezas.reduce((suma, pieza) => suma + pieza.precioBase * pieza.cantidad, 0) * 100) / 100
}

export function validarCombo(borrador: BorradorComboTs, otros: readonly ComboAdminTs[], idActual: number | null): ErroresCombo {
  const errores: { nombre?: string; descripcion?: string; precio?: string; fechas?: string; piezas?: string } = {}
  const nombre = limpiarNombre(borrador.nombre)
  if (!nombre) errores.nombre = 'Escribe el nombre del combo'
  else if (nombre.length > MAX_NOMBRE_COMBO) errores.nombre = `Máximo ${MAX_NOMBRE_COMBO} caracteres`
  else if (otros.some((c) => c.id !== idActual && c.nombre.toLowerCase() === nombre.toLowerCase())) errores.nombre = 'Ya existe un combo con ese nombre'

  if (borrador.descripcion.trim().length > MAX_DESCRIPCION_COMBO) errores.descripcion = `Máximo ${MAX_DESCRIPCION_COMBO} caracteres`

  const precio = leerPrecio(borrador.precio)
  if (!borrador.precio.trim()) errores.precio = 'Escribe el precio del combo'
  else if (precio === null) errores.precio = 'Escribe un precio válido, con hasta 2 decimales'
  else if (precio <= 0) errores.precio = 'El precio debe ser mayor a 0'
  else if (precio > MAX_PRECIO) errores.precio = 'El precio es demasiado grande'

  if (borrador.fechaInicio && borrador.fechaFin && borrador.fechaFin < borrador.fechaInicio)
    errores.fechas = 'La fecha de fin no puede ser anterior a la de inicio'

  if (borrador.piezas.length === 0) errores.piezas = 'Agrega las piezas del combo'
  else if (borrador.piezas.length > MAX_PIEZAS_DISTINTAS) errores.piezas = `Máximo ${MAX_PIEZAS_DISTINTAS} productos distintos`
  else if (borrador.piezas.some((p) => p.cantidad < 1 || p.cantidad > MAX_CANTIDAD_PIEZA)) errores.piezas = `Cada pieza lleva entre 1 y ${MAX_CANTIDAD_PIEZA}`
  else if (totalPiezas(borrador.piezas) < 2) errores.piezas = 'Un combo lleva al menos 2 piezas'
  return errores
}

export function sinErrores(errores: object): boolean {
  return Object.values(errores).every((valor) => !valor)
}

/** «Negro · M» (sin talla si es única). */
export function describirVariante(color: string | null, talla: string | null): string {
  return [color, talla && talla !== 'Única' ? talla : null].filter(Boolean).join(' · ')
}

/** Agrega la variante como pieza (o suma una más si ya estaba). */
export function agregarPieza(piezas: readonly PiezaComboAdminTs[], producto: ProductoConVariantesTs,
  variante: VarianteOpcionTs): PiezaComboAdminTs[] {
  const existente = piezas.find((p) => p.varianteProductoId === variante.id)
  if (existente) {
    return piezas.map((p) => p.varianteProductoId === variante.id
      ? { ...p, cantidad: Math.min(MAX_CANTIDAD_PIEZA, p.cantidad + 1) } : p)
  }
  return [...piezas, {
    varianteProductoId: variante.id, idProducto: producto.id, clave: producto.clave, producto: producto.nombre,
    marca: producto.marca, descripcion: describirVariante(variante.color, variante.talla),
    imagenUrl: variante.imagenUrl ?? producto.imagenUrl, cantidad: 1, existencia: variante.existencia,
    enVenta: producto.estado === 'PUBLICADO' || producto.estado === 'STOCK_BAJO', precioBase: producto.precioBase,
  }]
}

export function borradorVacio(): BorradorComboTs {
  return { nombre: '', descripcion: '', precio: '', fechaInicio: '', fechaFin: '', activo: true, piezas: [], imagen: null, quitarImagen: false }
}

export function borradorDe(combo: ComboAdminTs): BorradorComboTs {
  return {
    nombre: combo.nombre, descripcion: combo.descripcion ?? '', precio: combo.precio.toFixed(2),
    fechaInicio: combo.fechaInicio ?? '', fechaFin: combo.fechaFin ?? '', activo: combo.activo, piezas: combo.piezas,
    imagen: null, quitarImagen: false,
  }
}
