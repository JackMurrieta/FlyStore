/**
 * Exportaciones públicas del módulo administrar-contenido (panel «Administrar tienda»).
 */

export { default as ContenidoAdminVista } from './presentacion/vistas/ContenidoAdminVista'
export { ContenidoAdminModel } from './aplicacion/ContenidoAdminModel'
export { ContenidoAdminHttpService } from './infraestructura/ContenidoAdminHttpService'
export type { IContenidoAdminService } from './dominio/puertos/IContenidoAdminService'
