/**
 * Exportaciones públicas del módulo administrar-descuentos (panel «Administrar tienda»).
 */

export { default as CodigosDescuentoVista } from './presentacion/vistas/CodigosDescuentoVista'
export { CodigosDescuentoModel } from './aplicacion/CodigosDescuentoModel'
export { CodigosDescuentoHttpService } from './infraestructura/CodigosDescuentoHttpService'
export type { ICodigosDescuentoService } from './dominio/puertos/ICodigosDescuentoService'
