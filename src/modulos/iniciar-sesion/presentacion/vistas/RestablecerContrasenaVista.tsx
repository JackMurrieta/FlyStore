/**
 * /restablecer-contrasena · Nueva contraseña después de abrir el enlace del correo.
 * Requiere la sesión que abre ese enlace (ver /auth/confirmar); el backend acepta el cambio
 * solo si la sesión viene de un enlace de recuperación o de invitación reciente.
 * Con ?invitacion=1 es el empleado invitado que crea su primera contraseña.
 */

import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useSesion } from '@compartido/sesion'
import { contenedor } from '@app/contenedor'
import { Aviso, Boton, Campo, MedidorContrasena, Texto } from '@compartido/ui'
import { useRestablecerContrasena } from '../hooks/useCuentaPorCorreo'
import styles from './IniciarSesionVista.module.css'

export default function RestablecerContrasenaVista() {
  const [nueva, setNueva] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const { tieneRol } = useSesion()
  const invitacion = parametros.get('invitacion') === '1'
  const personal = tieneRol(['ADMIN', 'EMPLEADO'])
  const { guardando, errores, error, listo, guardar } = useRestablecerContrasena(contenedor.autenticacionService)

  const alGuardar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    void guardar(nueva, confirmacion)
  }

  return (
    <main className={styles.contenedor}>
      <div className={styles.tarjeta}>
        <Link to="/" className={styles.logo} aria-label="FlyStore, ir al inicio">
          <img src="/flyBlanco.svg" alt="" className={styles.logoImagen} />
        </Link>
        <header className={styles.encabezado}>
          <Texto variante="h2" como="h1">{invitacion ? 'Crea tu contraseña' : 'Crea tu nueva contraseña'}</Texto>
          <Texto variante="cuerpo" tono="secundario">
            {invitacion ? 'Con ella entrarás al panel de FlyStore. ' : ''}Usa al menos 8 caracteres, con minúscula, mayúscula, número y símbolo.
          </Texto>
        </header>

        {listo ? (
          <div className={styles.formulario}>
            <Aviso tono="exito" titulo={invitacion ? 'Contraseña creada' : 'Contraseña actualizada'}>
              {invitacion ? 'Tu cuenta está lista. La próxima vez entra con tu correo y esta contraseña.' : 'Ya puedes usar tu nueva contraseña para iniciar sesión.'}
            </Aviso>
            {personal
              ? <Boton variante="primario" anchoCompleto onClick={() => navegar('/admin')}>Ir al panel</Boton>
              : <Boton variante="primario" anchoCompleto onClick={() => navegar('/')}>Seguir comprando</Boton>}
            <Boton variante="secundario" anchoCompleto onClick={() => navegar('/perfil/seguridad')}>Ir a mi perfil</Boton>
          </div>
        ) : (
          <form onSubmit={alGuardar} className={styles.formulario} noValidate>
            {error && (
              <Aviso tono="error" titulo={error.vencido ? 'El enlace venció' : undefined}>
                {error.mensaje}{' '}
                {error.vencido && <Link to="/recuperar-contrasena" className={styles.enlace}>Pedir otro enlace</Link>}
              </Aviso>
            )}
            <Campo etiqueta="Nueva contraseña" type="password" value={nueva} onChange={(e) => setNueva(e.target.value)}
              autoComplete="new-password" maxLength={72} error={errores.nueva} />
            <MedidorContrasena contrasena={nueva} />
            <Campo etiqueta="Confirma tu nueva contraseña" type="password" value={confirmacion}
              onChange={(e) => setConfirmacion(e.target.value)} autoComplete="new-password" error={errores.confirmacion} />
            <Boton type="submit" variante="primario" anchoCompleto cargando={guardando}>{invitacion ? 'Crear contraseña' : 'Guardar contraseña'}</Boton>
          </form>
        )}
      </div>
    </main>
  )
}
