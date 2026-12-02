/**
 * Exportaciones públicas del módulo administrar-empleados (panel «Administrar tienda», solo ADMIN).
 */

export { default as EmpleadosAdminVista } from './presentacion/vistas/EmpleadosAdminVista'
export { EmpleadosAdminModel } from './aplicacion/EmpleadosAdminModel'
export { EmpleadosAdminHttpService } from './infraestructura/EmpleadosAdminHttpService'
export type { IEmpleadosAdminService } from './dominio/puertos/IEmpleadosAdminService'
