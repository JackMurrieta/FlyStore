/**
 * Listas del panel como tarjetas (productos, marcas, clientes, empleados, pedidos…): cada registro
 * es una tarjeta con su foto o ícono, título, estado, datos con su etiqueta y acciones. La rejilla
 * se acomoda sola al ancho: una columna en celular y varias en pantallas grandes, sin scroll horizontal.
 */

import type { CSSProperties, ReactNode } from 'react'
import admin from './admin.module.css'

export interface RejillaTarjetasProps {
  /** Nombre de la lista para lectores de pantalla (p. ej. «12 marcas, 10 visibles en la tienda»). */
  readonly etiqueta: string
  /** Ancho mínimo de cada tarjeta en px (por omisión 300). */
  readonly anchoMinimo?: number
  readonly children: ReactNode
}

export function RejillaTarjetas({ etiqueta, anchoMinimo = 300, children }: RejillaTarjetasProps) {
  return (
    <ul className={admin.rejillaTarjetas} aria-label={etiqueta} style={{ '--fly-tarjeta-min': `${anchoMinimo}px` } as CSSProperties}>
      {children}
    </ul>
  )
}

export interface DatoTarjeta {
  readonly etiqueta: string
  readonly valor: ReactNode
  /** Ocupa todo el ancho de la tarjeta (textos largos). */
  readonly ancho?: 'completo'
}

export interface TarjetaAdminProps {
  readonly titulo: ReactNode
  readonly subtitulo?: ReactNode
  /** Foto, logo o ícono a la izquierda del título. */
  readonly media?: ReactNode
  /** Foto grande arriba de la tarjeta (productos). */
  readonly portada?: ReactNode
  /** Estado (Visible, Oculta, Pagado…) junto al título. */
  readonly insignias?: ReactNode
  readonly datos?: readonly (DatoTarjeta | false | null | undefined)[]
  readonly acciones?: ReactNode
  /** Registro oculto o inactivo: se ve atenuado. */
  readonly inactiva?: boolean
  /** Contenido extra entre los datos y las acciones. */
  readonly children?: ReactNode
}

export function TarjetaAdmin({ titulo, subtitulo, media, portada, insignias, datos = [], acciones, inactiva = false, children }: TarjetaAdminProps) {
  const visibles = datos.filter((d): d is DatoTarjeta => Boolean(d))
  return (
    <li className={`${admin.tarjeta} ${inactiva ? admin.tarjetaInactiva : ''}`}>
      {portada && <div className={admin.portadaTarjeta}>{portada}</div>}
      <div className={admin.cabezaTarjeta}>
        {media && <span className={admin.mediaTarjeta} aria-hidden="true">{media}</span>}
        <div className={admin.tituloTarjeta}>
          <h3>{titulo}</h3>
          {subtitulo && <small>{subtitulo}</small>}
        </div>
        {insignias && <div className={admin.insigniasTarjeta}>{insignias}</div>}
      </div>
      {visibles.length > 0 && (
        <dl className={admin.datosTarjeta}>
          {visibles.map((dato) => (
            <div key={dato.etiqueta} className={dato.ancho === 'completo' ? admin.datoCompleto : undefined}>
              <dt>{dato.etiqueta}</dt>
              <dd>{dato.valor}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
      {acciones && <div className={admin.accionesTarjeta}>{acciones}</div>}
    </li>
  )
}
