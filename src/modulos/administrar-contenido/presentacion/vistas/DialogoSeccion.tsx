/**
 * Alta o edición de una fila de productos del inicio: título, subtítulo, productos elegidos a
 * mano (en orden) y si se ve en la tienda.
 */

import { useState, type FormEvent } from 'react'
import { Aviso, Boton, Campo, Dialogo } from '@compartido/ui'
import { SelectorProductos } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import type { BorradorSeccionTs, SeccionInicioAdminTs } from '../../dominio/ContenidoAdminTs'
import {
  MAX_PRODUCTOS_SECCION, MAX_SUBTITULO_SECCION, MAX_TITULO_SECCION, sinErrores, type ErroresSeccion,
} from '../../dominio/ReglasContenido'

export interface DialogoSeccionProps {
  readonly seccion: SeccionInicioAdminTs | null
  readonly guardando: boolean
  readonly error: string | null
  readonly validar: (borrador: BorradorSeccionTs) => ErroresSeccion
  readonly buscarProductos: (texto: string) => Promise<ProductoReferenciaTs[]>
  readonly alGuardar: (borrador: BorradorSeccionTs) => Promise<boolean>
  readonly alCerrar: () => void
}

export function DialogoSeccion({ seccion, guardando, error, validar, buscarProductos, alGuardar, alCerrar }: DialogoSeccionProps) {
  const [borrador, setBorrador] = useState<BorradorSeccionTs>({
    titulo: seccion?.titulo ?? '', subtitulo: seccion?.subtitulo ?? '', activo: seccion?.activo ?? true, productos: seccion?.productos ?? [],
  })
  const [errores, setErrores] = useState<ErroresSeccion>({})

  const cambiar = (cambios: Partial<BorradorSeccionTs>) => {
    const nuevo = { ...borrador, ...cambios }
    setBorrador(nuevo)
    if (!sinErrores(errores)) setErrores(validar(nuevo))
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = validar(borrador)
    setErrores(encontrados)
    if (!sinErrores(encontrados)) return
    if (await alGuardar(borrador)) alCerrar()
  }

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={seccion ? 'Editar fila de productos' : 'Nueva fila de productos'} icono="grid"
      alineacion="izquierda" ancho="ancho">
      <form className={admin.formulario} onSubmit={(e) => void enviar(e)} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        <div className={admin.dosColumnas}>
          <Campo etiqueta="Título" value={borrador.titulo} maxLength={MAX_TITULO_SECCION} autoFocus
            onChange={(e) => cambiar({ titulo: e.target.value })} error={errores.titulo} placeholder="Ej. Nuevos ingresos" />
          <Campo etiqueta="Subtítulo (opcional)" value={borrador.subtitulo} maxLength={MAX_SUBTITULO_SECCION}
            onChange={(e) => cambiar({ subtitulo: e.target.value })} error={errores.subtitulo} placeholder="Lo último que llegó a la tienda" />
        </div>
        <SelectorProductos etiqueta="Productos de la fila" ordenable seleccionados={borrador.productos}
          alCambiar={(productos) => cambiar({ productos })} buscar={buscarProductos} maximo={MAX_PRODUCTOS_SECCION}
          error={errores.productos}
          ayuda="Se muestran en este orden. Los que estén en borrador, sin existencia o de una marca oculta no aparecen en la tienda." />
        <label className={admin.interruptor}>
          <input type="checkbox" checked={borrador.activo} onChange={(e) => cambiar({ activo: e.target.checked })} />
          Se ve en el inicio
        </label>
        <div className={admin.botonesFormulario}>
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={guardando}>Cancelar</Boton>
          <Boton type="submit" variante="primario" cargando={guardando}>{seccion ? 'Guardar cambios' : 'Agregar fila'}</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
