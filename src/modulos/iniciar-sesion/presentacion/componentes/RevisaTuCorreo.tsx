/**
 * «Revisa tu correo» después de crear la cuenta: a qué correo llegó el enlace, botón para abrir
 * la bandeja del proveedor (Gmail, Outlook…), reenviar el correo y corregir el correo.
 * Cuando la persona confirma en otra pestaña, la vista de registro continúa sola.
 */

import { Aviso, Boton, Icono, Texto } from '@compartido/ui'
import { proveedorDeCorreo } from '../../dominio/ProveedorCorreo'
import estilos from './RevisaTuCorreo.module.css'

export interface RevisaTuCorreoProps {
  readonly correo: string
  readonly reenvio: { readonly enviando: boolean; readonly mensaje: string | null; readonly error: string | null; readonly restante: number }
  readonly confirmada: boolean
  readonly alReenviar: () => void
  readonly alComprobar: () => void
  readonly alCambiarCorreo: () => void
}

export function RevisaTuCorreo({ correo, reenvio, confirmada, alReenviar, alComprobar, alCambiarCorreo }: RevisaTuCorreoProps) {
  const proveedor = proveedorDeCorreo(correo)

  if (confirmada) {
    return (
      <section className={estilos.panel} aria-live="polite">
        <span className={`${estilos.icono} ${estilos.iconoListo}`}><Icono nombre="check" tamano={28} /></span>
        <Texto variante="h2" como="h1">¡Cuenta confirmada!</Texto>
        <Texto variante="cuerpo" tono="secundario">Te llevamos a donde ibas…</Texto>
      </section>
    )
  }

  return (
    <section className={estilos.panel} aria-labelledby="titulo-revisa-correo">
      <span className={estilos.icono}><Icono nombre="mail" tamano={28} /></span>
      <Texto variante="h2" como="h1" id="titulo-revisa-correo">Revisa tu correo</Texto>
      <Texto variante="cuerpo" tono="secundario">
        Te enviamos un enlace para confirmar tu cuenta a <strong className={estilos.correo}>{correo}</strong>.
        Ábrelo y tu sesión se abrirá sola; puedes dejar esta pestaña abierta.
      </Texto>

      {proveedor && (
        <a href={proveedor.url} target="_blank" rel="noopener noreferrer" className={estilos.abrir}>
          <Icono nombre="external" tamano={18} /> Abrir {proveedor.nombre}
        </a>
      )}

      <Boton variante="secundario" anchoCompleto onClick={alComprobar}>Ya confirmé mi correo</Boton>

      {reenvio.mensaje && <Aviso tono="exito">{reenvio.mensaje}</Aviso>}
      {reenvio.error && <Aviso tono="error">{reenvio.error}</Aviso>}

      <div className={estilos.ayuda}>
        <Texto variante="cuerpo-s" tono="secundario">¿No te llegó? Revisa la carpeta de spam o promociones.</Texto>
        <div className={estilos.acciones}>
          <Boton variante="fantasma" onClick={alReenviar} disabled={reenvio.restante > 0} cargando={reenvio.enviando}>
            {reenvio.restante > 0 ? `Reenviar en ${reenvio.restante} s` : 'Reenviar correo'}
          </Boton>
          <Boton variante="fantasma" onClick={alCambiarCorreo}>Cambiar correo</Boton>
        </div>
      </div>
    </section>
  )
}
