import { useContext, useEffect, useSyncExternalStore } from 'react'
import { MARCA } from '@compartido/config/marca'
import { TextosSitioContext } from './contexto'
import type { TextosTiendaTs } from './TextosTiendaTs'

/** Los de config/marca: se usan sin proveedor y mientras no llegan los del backend. */
export const TEXTOS_PREDETERMINADOS: TextosTiendaTs = {
  lineasTitulo: 'Nuestras líneas de producto',
  lineasSubtitulo: 'Explora nuestras categorías',
  descripcion: MARCA.descripcion,
  correo: MARCA.correoContacto,
  whatsapp: MARCA.telefonoWhatsapp,
  ciudad: MARCA.ciudad,
}

const sinSuscripcion = () => () => {}
const sinTextos = () => null

/** Textos del sitio que edita el personal; los predeterminados si aún no llegan o no hay proveedor. */
export function useTextosSitio(): TextosTiendaTs {
  const fuente = useContext(TextosSitioContext)
  const textos = useSyncExternalStore(fuente?.suscribir ?? sinSuscripcion, fuente?.obtenerTextos ?? sinTextos)

  useEffect(() => {
    fuente?.cargarTextos()
  }, [fuente])

  return textos ?? TEXTOS_PREDETERMINADOS
}
