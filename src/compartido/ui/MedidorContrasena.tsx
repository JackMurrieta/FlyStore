/**
 * Medidor de seguridad de la contraseña: barra roja (débil), amarilla (media) o verde (cumple
 * todo) y la lista de requisitos de Supabase con ✓ o ✗. Se usa debajo del campo de contraseña
 * nueva en registro, Mi perfil, restablecer contraseña e invitación de empleado.
 */

import { evaluarContrasena, REQUISITOS_CONTRASENA, type NivelContrasena } from '@compartido/reglas/contrasena'
import { Icono } from './iconos/Icono'
import estilos from './MedidorContrasena.module.css'

const ETIQUETA: Readonly<Record<NivelContrasena, string>> = {
  vacia: 'Escribe tu contraseña',
  debil: 'Débil',
  media: 'Casi lista',
  fuerte: 'Segura',
}

export interface MedidorContrasenaProps {
  readonly contrasena: string
  /** id para enlazarlo con aria-describedby del campo. */
  readonly id?: string
}

export function MedidorContrasena({ contrasena, id }: MedidorContrasenaProps) {
  const { nivel, cumplidos, total } = evaluarContrasena(contrasena)
  return (
    <div id={id} className={estilos.medidor} data-nivel={nivel}>
      <div className={estilos.encabezado}>
        <span className={estilos.etiqueta}>Seguridad</span>
        <span className={estilos.nivel} aria-live="polite">{ETIQUETA[nivel]}</span>
      </div>
      <div className={estilos.barra} role="meter" aria-label="Seguridad de la contraseña"
        aria-valuemin={0} aria-valuemax={total} aria-valuenow={cumplidos} aria-valuetext={`${ETIQUETA[nivel]}: ${cumplidos} de ${total} requisitos`}>
        <span className={estilos.relleno} style={{ width: `${(cumplidos / total) * 100}%` }} />
      </div>
      <ul className={estilos.requisitos} aria-label="Requisitos de la contraseña">
        {REQUISITOS_CONTRASENA.map((requisito) => {
          const cumple = requisito.cumple(contrasena)
          return (
            <li key={requisito.clave} className={cumple ? estilos.cumple : undefined}>
              <Icono nombre={cumple ? 'check' : 'x'} tamano={14} />
              <span>{requisito.texto}</span>
              <span className={estilos.soloLectores}>{cumple ? ' (cumple)' : ' (falta)'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
