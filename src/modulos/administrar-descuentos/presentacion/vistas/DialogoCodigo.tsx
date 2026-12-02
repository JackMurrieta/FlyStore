/**
 * Alta o edición de un código de descuento: texto, descuento por pieza, vigencia, límite de usos
 * y productos a los que aplica.
 */

import { useState, type FormEvent } from 'react'
import { Aviso, Boton, Campo, Dialogo } from '@compartido/ui'
import { SelectorProductos } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { ProductoReferenciaTs } from '@compartido/tipos/ProductoReferenciaTs'
import { BORRADOR_VACIO, type BorradorCodigoTs, type CodigoDescuentoTs } from '../../dominio/CodigoDescuentoTs'
import { MAX_PRODUCTOS_CODIGO, aBorrador, normalizarCodigo, sinErrores, type ErroresCodigo } from '../../dominio/ReglasCodigo'

export interface DialogoCodigoProps {
  readonly codigo: CodigoDescuentoTs | null
  readonly guardando: boolean
  readonly error: string | null
  readonly validar: (borrador: BorradorCodigoTs, actual: CodigoDescuentoTs | null) => ErroresCodigo
  readonly buscarProductos: (texto: string) => Promise<ProductoReferenciaTs[]>
  readonly alGuardar: (borrador: BorradorCodigoTs) => Promise<boolean>
  readonly alCerrar: () => void
}

export function DialogoCodigo({ codigo, guardando, error, validar, buscarProductos, alGuardar, alCerrar }: DialogoCodigoProps) {
  const [borrador, setBorrador] = useState<BorradorCodigoTs>(codigo ? aBorrador(codigo) : BORRADOR_VACIO)
  const [errores, setErrores] = useState<ErroresCodigo>({})

  const cambiar = (cambios: Partial<BorradorCodigoTs>) => {
    const nuevo = { ...borrador, ...cambios }
    setBorrador(nuevo)
    if (!sinErrores(errores)) setErrores(validar(nuevo, codigo))
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = validar(borrador, codigo)
    setErrores(encontrados)
    if (!sinErrores(encontrados)) return
    if (await alGuardar(borrador)) alCerrar()
  }

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={codigo ? `Editar ${codigo.codigo}` : 'Nuevo código de descuento'}
      icono="percent" alineacion="izquierda" ancho="ancho">
      <form className={admin.formulario} onSubmit={(e) => void enviar(e)} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        {codigo && codigo.usos > 0 && (
          <Aviso tono="info">Ya se usó {codigo.usos} {codigo.usos === 1 ? 'vez' : 'veces'}. Los pedidos registrados conservan el descuento con el que se hicieron.</Aviso>
        )}
        <div className={admin.dosColumnas}>
          <Campo etiqueta="Código" value={borrador.codigo} maxLength={30} autoFocus autoCapitalize="characters"
            onChange={(e) => cambiar({ codigo: normalizarCodigo(e.target.value) })} error={errores.codigo}
            ayuda="Lo que el cliente escribe en el carrito. Ej. BUENFIN26" />
          <Campo etiqueta="Descuento por pieza (MXN)" value={borrador.monto} inputMode="decimal"
            onChange={(e) => cambiar({ monto: e.target.value })} error={errores.monto}
            ayuda="Se resta a cada pieza de los productos elegidos" placeholder="50" />
        </div>
        <div className={admin.dosColumnas}>
          <Campo etiqueta="Válido desde" type="date" value={borrador.fechaInicio} max={borrador.fechaFin || undefined}
            onChange={(e) => cambiar({ fechaInicio: e.target.value })} ayuda={codigo ? 'Vacío = sin fecha de inicio' : 'Vacío = desde hoy'} />
          <Campo etiqueta="Válido hasta" type="date" value={borrador.fechaFin} min={borrador.fechaInicio || undefined}
            onChange={(e) => cambiar({ fechaFin: e.target.value })} error={errores.fechaFin} ayuda="Vacío = sin vencimiento; incluye ese día" />
        </div>
        <div className={admin.dosColumnas}>
          <Campo etiqueta="Límite de usos" value={borrador.limiteUsos} inputMode="numeric"
            onChange={(e) => cambiar({ limiteUsos: e.target.value.replace(/\D/g, '') })} error={errores.limiteUsos}
            ayuda="Pedidos que pueden usarlo. Vacío = sin límite" placeholder="Sin límite" />
          <label className={admin.interruptor} style={{ alignSelf: 'center' }}>
            <input type="checkbox" checked={borrador.activo} onChange={(e) => cambiar({ activo: e.target.checked })} />
            Activo (se puede canjear)
          </label>
        </div>
        <SelectorProductos etiqueta="Productos a los que aplica" seleccionados={borrador.productos}
          alCambiar={(productos) => cambiar({ productos })} buscar={buscarProductos}
          maximo={MAX_PRODUCTOS_CODIGO} error={errores.productos} />
        <div className={admin.botonesFormulario}>
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={guardando}>Cancelar</Boton>
          <Boton type="submit" variante="primario" cargando={guardando}>{codigo ? 'Guardar cambios' : 'Crear código'}</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
