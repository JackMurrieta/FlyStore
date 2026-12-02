/**
 * Pie de página (Figma «Pie de página» 148:160): marca, Tienda, Ayuda y Contacto.
 * Solo enlaza a rutas que existen o están planeadas (categorías del catálogo, CU-01).
 */

import { Link } from 'react-router-dom'
import { useSesion } from '@compartido/sesion/SesionContext'
import { Icono } from '@compartido/ui/iconos/Icono'
import { CATEGORIAS, MARCA, RUTAS_AYUDA, RUTAS_CUENTA, enlaceWhatsapp } from '@compartido/config/marca'
import { useTextosSitio } from '@compartido/contenido/useTextosSitio'
import styles from './Footer.module.css'

const AYUDA = [
  { etiqueta: 'Mis pedidos', ruta: RUTAS_CUENTA.misPedidos },
  { etiqueta: 'Preguntas frecuentes', ruta: RUTAS_AYUDA.preguntasFrecuentes },
  { etiqueta: 'Términos y condiciones', ruta: RUTAS_AYUDA.terminos },
  { etiqueta: 'Aviso de privacidad', ruta: RUTAS_AYUDA.privacidad },
] as const

export function Footer() {
  const { tieneRol } = useSesion()
  // Descripción y contacto los edita el personal en «Contenido del sitio»; vacío = no se muestra.
  const textos = useTextosSitio()
  const whatsapp = enlaceWhatsapp(undefined, textos.whatsapp)
  const anio = new Date().getFullYear()
  // «Mis pedidos» es de clientes (y de visitantes, que pasan por el login); el personal usa el panel.
  const ayuda = tieneRol(['ADMIN', 'EMPLEADO']) ? AYUDA.filter((enlace) => enlace.ruta !== RUTAS_CUENTA.misPedidos) : AYUDA

  return (
    <footer className={styles.footer}>
      <div className={styles.contenedor}>
        <div className={styles.columnas}>
          <div className={styles.marca}>
            <Link to="/" className={styles.logo} aria-label="FlyStore, ir al inicio">
              <img src="/flyBlanco.svg" alt="" width={76} height={44} />
            </Link>
            {textos.descripcion && <p className={styles.descripcion}>{textos.descripcion}</p>}
          </div>

          <nav className={styles.columna} aria-labelledby="pie-tienda">
            <h2 id="pie-tienda" className={styles.titulo}>Tienda</h2>
            <ul>
              {CATEGORIAS.map((categoria) => (
                <li key={categoria.ruta}><Link to={categoria.ruta} className={styles.enlace}>{categoria.nombre}</Link></li>
              ))}
            </ul>
          </nav>

          <nav className={styles.columna} aria-labelledby="pie-ayuda">
            <h2 id="pie-ayuda" className={styles.titulo}>Ayuda</h2>
            <ul>
              {ayuda.map((enlace) => (
                <li key={enlace.ruta}><Link to={enlace.ruta} className={styles.enlace}>{enlace.etiqueta}</Link></li>
              ))}
            </ul>
          </nav>

          <div className={styles.columna}>
            <h2 className={styles.titulo}>Contacto</h2>
            {textos.correo && (
              <a href={`mailto:${textos.correo}`} className={styles.correo}>
                <Icono nombre="mail" tamano={16} /> {textos.correo}
              </a>
            )}
            {whatsapp && (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={styles.whatsapp}>
                <Icono nombre="whatsapp" tamano={18} /> Escríbenos por WhatsApp
              </a>
            )}
            {textos.ciudad && <p className={styles.ciudad}>{textos.ciudad}</p>}
          </div>
        </div>

        <div className={styles.divisor} role="presentation" />
        <p className={styles.legal}>© {anio} {MARCA.nombreComercial} · Todos los precios en MXN</p>
      </div>
    </footer>
  )
}
