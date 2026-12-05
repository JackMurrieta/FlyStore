import { useState } from 'react'
import { Icono } from '@compartido/ui/iconos/Icono'
import estilos from '../vistas/CatalogoAdmin.module.css'

/** Foto del producto; si falta o no carga se muestra un ícono. «portada» llena la parte de arriba de su tarjeta. */
export function ProductoMiniatura({ imagen, nombre, portada = false }: { imagen: string; nombre: string; portada?: boolean }) {
  const [fallo, setFallo] = useState(false)
  const contenido = imagen && !fallo ? <img src={imagen} alt={nombre} loading="lazy" onError={() => setFallo(true)} />
    : <Icono nombre="image" tamano={portada ? 36 : 20} />
  return portada ? contenido : <span className={estilos.miniatura}>{contenido}</span>
}
