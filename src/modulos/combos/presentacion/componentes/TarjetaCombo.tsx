/**
 * Tarjeta de combo (página /combos y fila del inicio): foto, nombre, cuántos productos incluye,
 * precio del combo y el precio normal tachado con el ahorro.
 */

import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Icono } from '@compartido/ui'
import { formatearPrecio } from '@modulos/consultar-catalogo/presentacion/formato'
import tarjeta from '@modulos/consultar-catalogo/presentacion/componentes/tarjeta.module.css'
import type { ComboTiendaTs } from '../../dominio/ComboTiendaTs'
import { porcentajeAhorro } from '../../dominio/ReglasCombos'
import { rutasCombos } from '../rutasCombos'
import estilos from './combos.module.css'

export function TarjetaCombo({ combo, indice = 0 }: { readonly combo: ComboTiendaTs; readonly indice?: number }) {
  const destino = rutasCombos.combo(combo.id)
  const porcentaje = porcentajeAhorro(combo.precio, combo.precioRegular)
  const estilo = { '--retraso': `${Math.min(indice, 12) * 45}ms` } as CSSProperties
  return (
    <article data-fly-card data-fly-reveal className={tarjeta.tarjeta} style={estilo} aria-label={`Combo ${combo.nombre}`}>
      <Link viewTransition to={destino} className={tarjeta.foto} tabIndex={-1} aria-hidden="true">
        {combo.imagenUrl
          ? <img src={combo.imagenUrl} alt="" loading="lazy" decoding="async" className={tarjeta.imagen} />
          : <span className={tarjeta.sinFoto}><Icono nombre="package" tamano={28} /></span>}
        <span className={estilos.sello}>{porcentaje > 0 ? `−${porcentaje}%` : 'Combo'}</span>
        {combo.disponibles <= 0 && <span className={estilos.agotado}>Agotado</span>}
      </Link>
      <Link viewTransition to={destino} className={tarjeta.info}>
        <span className={tarjeta.marca}>Combo · {combo.piezas.length} {combo.piezas.length === 1 ? 'producto' : 'productos'}</span>
        <span className={tarjeta.nombre}>{combo.nombre}</span>
        <span className={tarjeta.precio}>
          <strong>{formatearPrecio(combo.precio)}</strong>
          {combo.ahorro > 0 && <s className={estilos.precioRegular}>{formatearPrecio(combo.precioRegular)}</s>}
        </span>
        <span className={tarjeta.conteoColores}>
          {combo.piezas.slice(0, 3).map((pieza) => pieza.producto).join(' + ')}{combo.piezas.length > 3 ? '…' : ''}
        </span>
      </Link>
    </article>
  )
}
