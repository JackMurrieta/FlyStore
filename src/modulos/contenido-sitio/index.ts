/**
 * Exportaciones públicas del módulo contenido-sitio: el contenido del inicio y los textos del pie
 * que el personal edita en «Contenido del sitio» (administrar-contenido).
 */

export { ContenidoSitioModel } from './aplicacion/ContenidoSitioModel'
export { ContenidoSitioHttpGateway } from './infraestructura/ContenidoSitioHttpGateway'
export { useContenidoInicio } from './presentacion/hooks/useContenidoInicio'
export type { IContenidoSitioGateway } from './dominio/puertos/IContenidoSitioGateway'
export type { ContenidoInicioTs, SlideTs, PromocionTs, FilaProductosTs, LineaInicioTs } from './dominio/ContenidoSitioTs'
export { esEnlaceExterno } from './dominio/ContenidoSitioTs'
