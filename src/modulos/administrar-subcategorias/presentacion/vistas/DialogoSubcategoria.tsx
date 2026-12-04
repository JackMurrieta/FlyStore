/**
 * Alta o edición de una subcategoría: línea, nombre y descripción.
 * Con productos la línea queda fija (sus tallas dependen de ella).
 */

import { useState, type FormEvent } from 'react'
import { Aviso, Boton, Campo, Dialogo } from '@compartido/ui'
import admin from '@compartido/ui/admin/admin.module.css'
import type { BorradorSubcategoriaTs, LineaSubcategoriasTs, SubcategoriaAdminTs } from '../../dominio/SubcategoriaAdminTs'
import {
  MAX_DESCRIPCION_SUBCATEGORIA, MAX_NOMBRE_SUBCATEGORIA, sinErrores, type ErroresSubcategoria,
} from '../../dominio/ReglasSubcategoria'

export interface DialogoSubcategoriaProps {
  /** null = subcategoría nueva */
  readonly subcategoria: SubcategoriaAdminTs | null
  /** Línea elegida de inicio al crear desde el bloque de una línea. */
  readonly idCategoriaInicial: number | null
  readonly lineas: readonly LineaSubcategoriasTs[]
  readonly guardando: boolean
  readonly error: string | null
  readonly validar: (borrador: BorradorSubcategoriaTs, actual: SubcategoriaAdminTs | null) => ErroresSubcategoria
  readonly alGuardar: (borrador: BorradorSubcategoriaTs) => Promise<boolean>
  readonly alCerrar: () => void
}

export function DialogoSubcategoria({
  subcategoria, idCategoriaInicial, lineas, guardando, error, validar, alGuardar, alCerrar,
}: DialogoSubcategoriaProps) {
  const [borrador, setBorrador] = useState<BorradorSubcategoriaTs>({
    nombre: subcategoria?.nombre ?? '',
    descripcion: subcategoria?.descripcion ?? '',
    idCategoria: subcategoria?.idCategoria ?? idCategoriaInicial,
  })
  const [errores, setErrores] = useState<ErroresSubcategoria>({})
  const lineaFija = (subcategoria?.productos ?? 0) > 0

  const cambiar = (cambios: Partial<BorradorSubcategoriaTs>) => {
    const nuevo = { ...borrador, ...cambios }
    setBorrador(nuevo)
    if (!sinErrores(errores)) setErrores(validar(nuevo, subcategoria))
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = validar(borrador, subcategoria)
    setErrores(encontrados)
    if (!sinErrores(encontrados)) return
    if (await alGuardar(borrador)) alCerrar()
  }

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={subcategoria ? 'Editar subcategoría' : 'Nueva subcategoría'}
      icono="layers" alineacion="izquierda">
      <form className={admin.formulario} onSubmit={(e) => void enviar(e)} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        <div className={admin.campo}>
          <label htmlFor="linea-subcategoria">Línea</label>
          <select id="linea-subcategoria" className={admin.control} value={borrador.idCategoria ?? ''} disabled={lineaFija}
            onChange={(e) => cambiar({ idCategoria: e.target.value ? Number(e.target.value) : null })}
            aria-invalid={Boolean(errores.idCategoria)}>
            <option value="">Elige una línea</option>
            {lineas.map((linea) => <option key={linea.id} value={linea.id}>{linea.nombre}</option>)}
          </select>
          {lineaFija && (
            <p className={admin.ayuda}>
              Tiene {subcategoria?.productos} {subcategoria?.productos === 1 ? 'producto' : 'productos'}: no puede cambiar de línea
              porque sus tallas dependen de ella.
            </p>
          )}
          {errores.idCategoria && <p className={admin.errorCampo}>{errores.idCategoria}</p>}
        </div>
        <Campo etiqueta="Nombre" value={borrador.nombre} maxLength={MAX_NOMBRE_SUBCATEGORIA} autoFocus
          onChange={(e) => cambiar({ nombre: e.target.value })} error={errores.nombre} placeholder="Ej. Snapback" />
        <div className={admin.campo}>
          <label htmlFor="descripcion-subcategoria">Descripción (opcional)</label>
          <textarea id="descripcion-subcategoria" className={admin.control} rows={3} value={borrador.descripcion}
            maxLength={MAX_DESCRIPCION_SUBCATEGORIA} onChange={(e) => cambiar({ descripcion: e.target.value })}
            aria-invalid={Boolean(errores.descripcion)} />
          <span className={admin.contador}>{borrador.descripcion.length}/{MAX_DESCRIPCION_SUBCATEGORIA}</span>
          {errores.descripcion && <p className={admin.errorCampo}>{errores.descripcion}</p>}
        </div>
        <div className={admin.botonesFormulario}>
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={guardando}>Cancelar</Boton>
          <Boton type="submit" variante="primario" cargando={guardando}>{subcategoria ? 'Guardar cambios' : 'Agregar subcategoría'}</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
