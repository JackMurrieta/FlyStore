/**
 * Exportaciones públicas del módulo administrar-combos (panel «Administrar tienda»).
 * El contenedor importa las rutas profundas; las vistas se cargan con lazy().
 */

export { default as CombosAdminVista } from './presentacion/vistas/CombosAdminVista'
export { CombosAdminModel } from './aplicacion/CombosAdminModel'
export { CombosAdminHttpService } from './infraestructura/CombosAdminHttpService'
export type { ICombosAdminService } from './dominio/puertos/ICombosAdminService'
