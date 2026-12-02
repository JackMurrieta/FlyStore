/**
 * Textos de la tienda que el personal edita en «Contenido del sitio» y que usa el layout
 * (pie de página) y el inicio. Un texto vacío se oculta.
 */
export interface TextosTiendaTs {
  readonly lineasTitulo: string
  readonly lineasSubtitulo: string
  readonly descripcion: string
  readonly correo: string
  /** Lada de país + número, solo dígitos (ej. 526441234567); vacío = sin WhatsApp */
  readonly whatsapp: string
  readonly ciudad: string
}
