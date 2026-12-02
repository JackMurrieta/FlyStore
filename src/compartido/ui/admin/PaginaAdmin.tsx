/**
 * Estructura común de las secciones del panel «Administrar tienda»: sobretítulo, título,
 * descripción y acciones a la derecha; el contenido va debajo. El panel ya aporta <main>.
 */

import type { ReactNode } from 'react'
import { Aviso } from '../Aviso'
import { Boton } from '../Boton'
import { Icono, type NombreIcono } from '../iconos/Icono'
import estilos from './admin.module.css'

export interface PaginaAdminProps {
  readonly titulo: string
  readonly descripcion?: string
  readonly acciones?: ReactNode
  readonly children: ReactNode
}

export function PaginaAdmin({ titulo, descripcion, acciones, children }: PaginaAdminProps) {
  return (
    <div className={estilos.pagina}>
      <header className={estilos.encabezado}>
        <div>
          <p className={estilos.sobretitulo}>Administrar tienda</p>
          <h1 className={estilos.titulo}>{titulo}</h1>
          {descripcion && <p className={estilos.descripcion}>{descripcion}</p>}
        </div>
        {acciones && <div className={estilos.accionesEncabezado}>{acciones}</div>}
      </header>
      {children}
    </div>
  )
}

export interface VacioAdminProps {
  readonly icono: NombreIcono
  readonly titulo: string
  readonly children?: ReactNode
  readonly accion?: ReactNode
}

/** Lista sin resultados o sección todavía vacía. */
export function VacioAdmin({ icono, titulo, children, accion }: VacioAdminProps) {
  return (
    <div className={estilos.vacio}>
      <Icono nombre={icono} tamano={32} />
      <h2>{titulo}</h2>
      {children && <p>{children}</p>}
      {accion}
    </div>
  )
}

export interface AvisosAdminProps {
  readonly error: string | null | undefined
  readonly mensaje: string | null | undefined
  readonly alCerrar: () => void
}

/** Error de la última acción y confirmación de éxito, con botón para cerrarla. */
export function AvisosAdmin({ error, mensaje, alCerrar }: AvisosAdminProps) {
  if (!error && !mensaje) return null
  return (
    <div className={estilos.avisos} aria-live="polite">
      {error && <Aviso tono="error">{error}</Aviso>}
      {mensaje && (
        <div className={estilos.avisoConCierre}>
          <Aviso tono="exito">{mensaje}</Aviso>
          <Boton variante="fantasma" onClick={alCerrar} aria-label="Cerrar aviso">
            <Icono nombre="x" tamano={16} />
          </Boton>
        </div>
      )}
    </div>
  )
}

