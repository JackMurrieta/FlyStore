/**
 * Vista de Registro
 * Basada en diseño registrarse.png
 */

import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { esRutaInterna, guardarRutaPendiente, tomarRutaPendiente } from '@compartido/sesion'
import { errorContrasenaNueva } from '@compartido/reglas/contrasena'
import { MedidorContrasena } from '@compartido/ui/MedidorContrasena'
import { contenedor } from '@app/contenedor'
import { useRegistro } from '../hooks/useRegistro'
import { Texto } from '@compartido/ui/Texto'
import { Campo } from '@compartido/ui/Campo'
import { Boton } from '@compartido/ui/Boton'
import { Aviso } from '@compartido/ui/Aviso'
import { Radio } from '@compartido/ui/Radio'
import { Icono } from '@compartido/ui/iconos/Icono'
import type { TipoCliente } from '../../aplicacion/dto/RegistroDTO'
import { RevisaTuCorreo } from '../componentes/RevisaTuCorreo'
import styles from './RegistroVista.module.css'

export default function RegistroVista() {
  const navigate = useNavigate()
  const [parametros] = useSearchParams()
  // A dónde volver: la ficha del producto si venía de «Agregar al carrito» (CU-01 → CU-02).
  const redirigirParam = parametros.get('redirigir')
  const redirigir = esRutaInterna(redirigirParam) ? redirigirParam : null

  const [nombreCompleto, setNombreCompleto] = useState('')
  const [telefono, setTelefono] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tipoCliente, setTipoCliente] = useState<TipoCliente>('BASE')
  const [errorNombre, setErrorNombre] = useState<string | null>(null)
  const [errorPassword, setErrorPassword] = useState<string | null>(null)

  const {
    cargando, error, pendiente, confirmada, reenvio, registrar, reenviar, comprobarConfirmacion, cambiarCorreo, registrarConGoogle,
  } = useRegistro(contenedor.autenticacionService, contenedor.sesionModel)

  // Confirmó el correo (en otra pestaña): la sesión ya está abierta, se continúa donde iba.
  useEffect(() => {
    if (!confirmada) return
    const temporizador = setTimeout(() => navigate(tomarRutaPendiente() ?? redirigir ?? '/', { replace: true }), 1200)
    return () => clearTimeout(temporizador)
  }, [confirmada, navigate, redirigir])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // Dividir nombre completo en nombre y apellidos (el backend exige los dos)
    const partes = nombreCompleto.trim().split(/\s+/).filter(Boolean)
    if (partes.length < 2) {
      setErrorNombre('Escribe tu nombre y al menos un apellido.')
      return
    }
    // Misma regla que Supabase: 8+ caracteres con minúscula, mayúscula, número y símbolo.
    const problemaPassword = errorContrasenaNueva(password)
    if (problemaPassword) {
      setErrorPassword(problemaPassword)
      return
    }
    const nombre = partes[0] ?? ''
    const apellidos = partes.slice(1).join(' ')

    // Si la cuenta pide confirmar el correo, el enlace del correo regresa aquí después (ConfirmarCuentaVista).
    guardarRutaPendiente(redirigir)

    const resultado = await registrar({
      nombre,
      apellidos,
      email,
      telefono,
      password,
      tipo_usuario: tipoCliente,
    })

    // Sin confirmación de correo la sesión ya está abierta. Con confirmación se queda en «Revisa tu correo».
    if (resultado === 'sesion') {
      tomarRutaPendiente()
      navigate(redirigir ?? '/')
    }
  }

  const handleGoogleRegistro = () => {
    registrarConGoogle(redirigir ?? undefined)
  }

  return (
    <div className={styles.contenedor}>
      <div className={styles.tarjeta}>
        {/* Logo FLY */}
        <div className={styles.logo}>
          <img src="/flyBlanco.svg" alt="FLY" className={styles.logoImagen} />
        </div>

        {pendiente ? (
          <RevisaTuCorreo correo={pendiente.correo} reenvio={reenvio} confirmada={confirmada}
            alReenviar={() => void reenviar()}
            alComprobar={() => void comprobarConfirmacion()}
            alCambiarCorreo={cambiarCorreo} />
        ) : <>
        {/* Ícono de usuario circular */}
        <div className={styles.iconoUsuario}>
          <Icono nombre="user" tamano={32} />
        </div>

        {/* Encabezado */}
        <header className={styles.encabezado}>
          <Texto variante="h2" como="h1">
            Crear cuenta
          </Texto>
          <Texto variante="cuerpo" tono="secundario">
            Guarda tu historial, favoritos y datos para comprar más rápido.
          </Texto>
        </header>

        {error && <Aviso tono="error">{error.mensaje}</Aviso>}

        {/* Botón de Google primero */}
        <Boton
          variante="secundario"
          anchoCompleto
          onClick={handleGoogleRegistro}
          disabled={cargando}
          icono={<Icono nombre="google" tamano={20} />}
        >
          Continuar con Google
        </Boton>

        {/* Divisor */}
        <div className={styles.divisor}>
          <span className={styles.divisorLinea} />
          <Texto variante="etiqueta" tono="secundario">
            o
          </Texto>
          <span className={styles.divisorLinea} />
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className={styles.formulario}>
          <Campo
            type="text"
            value={nombreCompleto}
            onChange={(e) => {
              setNombreCompleto(e.target.value)
              setErrorNombre(null)
            }}
            placeholder="Nombre completo"
            error={errorNombre ?? undefined}
            required
            autoComplete="name"
          />

          <Campo
            type="tel"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="Teléfono"
            required
            autoComplete="tel"
          />

          <Campo
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Correo electrónico"
            required
            autoComplete="email"
          />

          <Campo
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setErrorPassword(null)
            }}
            placeholder="Contraseña"
            required
            maxLength={72}
            error={errorPassword ?? undefined}
            autoComplete="new-password"
          />
          <MedidorContrasena contrasena={password} />

          {/* Tipo de cliente */}
          <div className={styles.tipoCliente}>
            <Texto variante="etiqueta-fuerte" className={styles.tipoClienteTitulo}>
              Tipo de cliente
            </Texto>
            <div className={styles.tipoClienteOpciones}>
              <Radio
                name="tipo_cliente"
                value="BASE"
                etiqueta="Base"
                descripcion="Precios regulares"
                checked={tipoCliente === 'BASE'}
                onChange={(e) => setTipoCliente(e.target.value as TipoCliente)}
              />
              <Radio
                name="tipo_cliente"
                value="MAYOREO"
                etiqueta="Mayoreo"
                descripcion="Descuentos por volumen"
                checked={tipoCliente === 'MAYOREO'}
                onChange={(e) => setTipoCliente(e.target.value as TipoCliente)}
              />
              <Radio
                name="tipo_cliente"
                value="DISTRIBUIDOR"
                etiqueta="Distribuidor"
                descripcion="Precios especiales de distribución"
                checked={tipoCliente === 'DISTRIBUIDOR'}
                onChange={(e) => setTipoCliente(e.target.value as TipoCliente)}
              />
              <Radio
                name="tipo_cliente"
                value="EMPRENDEDOR"
                etiqueta="Emprendedor"
                descripcion="Herramientas para tu negocio"
                checked={tipoCliente === 'EMPRENDEDOR'}
                onChange={(e) => setTipoCliente(e.target.value as TipoCliente)}
              />
              <Radio
                name="tipo_cliente"
                value="SOCIO_COMERCIAL"
                etiqueta="Socio comercial"
                descripcion="Beneficios exclusivos"
                checked={tipoCliente === 'SOCIO_COMERCIAL'}
                onChange={(e) => setTipoCliente(e.target.value as TipoCliente)}
              />
            </div>
          </div>

          <Boton type="submit" variante="primario" anchoCompleto cargando={cargando}>
            CREAR CUENTA
          </Boton>
        </form>
        </>}

        {/* Footer */}
        <footer className={styles.pie}>
          <Texto variante="cuerpo-s" tono="secundario">
            ¿Ya tienes cuenta?{' '}
            <Link to="/iniciar-sesion" className={styles.enlace}>
              Inicia sesión
            </Link>
          </Texto>
          <Texto variante="mini" tono="secundario" className={styles.footer}>
            FLY STORE · CIUDAD OBREGÓN
          </Texto>
        </footer>
      </div>
    </div>
  )
}
