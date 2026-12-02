/**
 * Alta o edición de una marca: nombre, logo y si se ve en la tienda.
 */

import { useState, type FormEvent } from 'react'
import { Aviso, Boton, Campo, Dialogo } from '@compartido/ui'
import { SelectorImagen } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { BorradorMarcaTs, MarcaAdminTs } from '../../dominio/MarcaAdminTs'
import { MAX_NOMBRE_MARCA, sinErrores, type ErroresMarca } from '../../dominio/ReglasMarca'

export interface DialogoMarcaProps {
  /** null = marca nueva */
  readonly marca: MarcaAdminTs | null
  readonly guardando: boolean
  readonly error: string | null
  readonly validar: (borrador: BorradorMarcaTs, idActual: number | null) => ErroresMarca
  readonly alGuardar: (borrador: BorradorMarcaTs) => Promise<boolean>
  readonly alCerrar: () => void
}

export function DialogoMarca({ marca, guardando, error, validar, alGuardar, alCerrar }: DialogoMarcaProps) {
  const [borrador, setBorrador] = useState<BorradorMarcaTs>({
    nombre: marca?.nombre ?? '', activa: marca?.activa ?? true, logo: null, quitarLogo: false,
  })
  const [errores, setErrores] = useState<ErroresMarca>({})
  const cambiar = (cambios: Partial<BorradorMarcaTs>) => {
    const nuevo = { ...borrador, ...cambios }
    setBorrador(nuevo)
    if (!sinErrores(errores)) setErrores(validar(nuevo, marca?.id ?? null))
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = validar(borrador, marca?.id ?? null)
    setErrores(encontrados)
    if (!sinErrores(encontrados)) return
    if (await alGuardar(borrador)) alCerrar()
  }

  const logoActual = borrador.quitarLogo ? null : marca?.logoUrl ?? null

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={marca ? 'Editar marca' : 'Nueva marca'} icono="award" alineacion="izquierda">
      <form className={admin.formulario} onSubmit={(e) => void enviar(e)} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        <Campo etiqueta="Nombre" value={borrador.nombre} maxLength={MAX_NOMBRE_MARCA} autoFocus
          onChange={(e) => cambiar({ nombre: e.target.value })} error={errores.nombre} placeholder="Ej. New Era" />
        <SelectorImagen etiqueta="Logo" urlActual={logoActual} archivo={borrador.logo} error={errores.logo}
          ayuda="Opcional. PNG con fondo transparente se ve mejor. Hasta 5 MB."
          alElegir={(logo) => cambiar({ logo })}
          alQuitar={marca?.logoUrl ? () => cambiar({ quitarLogo: true }) : undefined} />
        <label className={admin.interruptor}>
          <input type="checkbox" checked={borrador.activa} onChange={(e) => cambiar({ activa: e.target.checked })} />
          Se ve en la tienda
        </label>
        {!borrador.activa && (
          <p className={admin.ayuda}>
            Oculta la marca y {marca && marca.productos > 0 ? `sus ${marca.productos} productos` : 'sus productos'} de la tienda.
            Los productos conservan su estado y vuelven a verse al reactivarla.
          </p>
        )}
        <div className={admin.botonesFormulario}>
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={guardando}>Cancelar</Boton>
          <Boton type="submit" variante="primario" cargando={guardando}>{marca ? 'Guardar cambios' : 'Agregar marca'}</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
