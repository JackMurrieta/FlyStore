/**
 * Exportaciones públicas del módulo administrar-marcas (panel «Administrar tienda»).
 * El contenedor importa las rutas profundas; las vistas se cargan con lazy().
 */

export { default as MarcasAdminVista } from './presentacion/vistas/MarcasAdminVista'
export { MarcasAdminModel } from './aplicacion/MarcasAdminModel'
export { MarcasAdminHttpService } from './infraestructura/MarcasAdminHttpService'
export type { IMarcasAdminService } from './dominio/puertos/IMarcasAdminService'
