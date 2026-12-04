/**
 * Exportaciones públicas del módulo administrar-subcategorias (panel «Administrar tienda»).
 * El contenedor importa las rutas profundas; las vistas se cargan con lazy().
 */

export { default as SubcategoriasAdminVista } from './presentacion/vistas/SubcategoriasAdminVista'
export { SubcategoriasAdminModel } from './aplicacion/SubcategoriasAdminModel'
export { SubcategoriasAdminHttpService } from './infraestructura/SubcategoriasAdminHttpService'
export type { ISubcategoriasAdminService } from './dominio/puertos/ISubcategoriasAdminService'
