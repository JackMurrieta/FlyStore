/**
 * /admin/contenido · Contenido del sitio que el personal cambia sin tocar el código: carrusel,
 * tarjetas de las líneas, tarjetas promocionales, filas de productos del inicio y textos de contacto. ADMIN y EMPLEADO.
 */

import { useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { contenedor } from '@app/contenedor'
import { Icono, type NombreIcono } from '@compartido/ui'
import { AvisosAdmin, PaginaAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import { useContenidoAdmin } from '../hooks/useContenidoAdmin'
import { PanelBanners } from './PanelBanners'
import { PanelLineas } from './PanelLineas'
import { PanelSecciones } from './PanelSecciones'
import { PanelTextos } from './PanelTextos'
import estilos from './contenido.module.css'

type Pestana = 'carrusel' | 'lineas' | 'promociones' | 'secciones' | 'textos'

const PESTANAS: readonly { readonly clave: Pestana; readonly etiqueta: string; readonly icono: NombreIcono }[] = [
  { clave: 'carrusel', etiqueta: 'Carrusel', icono: 'image' },
  { clave: 'lineas', etiqueta: 'Líneas', icono: 'layers' },
  { clave: 'secciones', etiqueta: 'Filas de productos', icono: 'grid' },
  { clave: 'promociones', etiqueta: 'Tarjetas promocionales', icono: 'tag' },
  { clave: 'textos', etiqueta: 'Textos y contacto', icono: 'file' },
]

export default function ContenidoAdminVista() {
  const { estado, model } = useContenidoAdmin(contenedor.modelosAdmin.contenido)
  const [pestana, setPestana] = useState<Pestana>('carrusel')
  const conteo: Record<Pestana, number | null> = {
    carrusel: estado.carrusel.length, lineas: null, promociones: estado.promociones.length, secciones: estado.secciones.length, textos: null,
  }

  const cambiarPestana = (clave: Pestana) => {
    model.limpiarAvisos()
    setPestana(clave)
  }

  // Flechas izquierda/derecha entre pestañas (patrón ARIA de pestañas).
  const alTeclear = (evento: KeyboardEvent<HTMLDivElement>) => {
    if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return
    const indice = PESTANAS.findIndex((p) => p.clave === pestana)
    const siguiente = PESTANAS[(indice + (evento.key === 'ArrowRight' ? 1 : PESTANAS.length - 1)) % PESTANAS.length]!
    cambiarPestana(siguiente.clave)
    document.getElementById(`pestana-${siguiente.clave}`)?.focus()
  }

  return (
    <PaginaAdmin titulo="Contenido del sitio"
      descripcion="Lo que ve el cliente en el inicio y en el pie de página. Los cambios se publican al guardar."
      acciones={<Link to="/" target="_blank" rel="noopener" className={admin.ayuda}><Icono nombre="external" tamano={14} /> Ver la tienda</Link>}>

      <div role="tablist" aria-label="Partes del sitio" className={estilos.pestanas} onKeyDown={alTeclear}>
        {PESTANAS.map((p) => (
          <button key={p.clave} id={`pestana-${p.clave}`} type="button" role="tab" className={estilos.pestana}
            aria-selected={pestana === p.clave} aria-controls={`panel-${p.clave}`} tabIndex={pestana === p.clave ? 0 : -1}
            onClick={() => cambiarPestana(p.clave)}>
            <Icono nombre={p.icono} tamano={16} /> {p.etiqueta}
            {conteo[p.clave] !== null && <span className={estilos.conteo}>{conteo[p.clave]}</span>}
          </button>
        ))}
      </div>

      <AvisosAdmin error={estado.error} mensaje={estado.mensaje} alCerrar={() => model.limpiarAvisos()} />

      <section id={`panel-${pestana}`} role="tabpanel" aria-labelledby={`pestana-${pestana}`}>
        {estado.cargando && estado.carrusel.length === 0 && estado.secciones.length === 0 ? (
          <p className={admin.ayuda}>Cargando contenido…</p>
        ) : pestana === 'carrusel' || pestana === 'promociones' ? (
          <PanelBanners key={pestana} model={model} ubicacion={pestana === 'carrusel' ? 'CARRUSEL' : 'PROMOCION'}
            banners={pestana === 'carrusel' ? estado.carrusel : estado.promociones} guardando={estado.guardando} error={estado.error} />
        ) : pestana === 'lineas' ? (
          <PanelLineas model={model} lineas={estado.lineas} guardando={estado.guardando} error={estado.error} />
        ) : pestana === 'secciones' ? (
          <PanelSecciones model={model} secciones={estado.secciones} guardando={estado.guardando} error={estado.error} />
        ) : (
          <PanelTextos key={JSON.stringify(estado.textos)} model={model} textos={estado.textos} guardando={estado.guardando} />
        )}
      </section>
    </PaginaAdmin>
  )
}
