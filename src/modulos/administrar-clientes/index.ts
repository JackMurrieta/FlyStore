/**
 * Exportaciones públicas del módulo administrar-clientes (panel «Administrar tienda»).
 */

export { default as ClientesAdminVista } from './presentacion/vistas/ClientesAdminVista'
export { ClientesAdminModel } from './aplicacion/ClientesAdminModel'
export { ClientesAdminHttpService } from './infraestructura/ClientesAdminHttpService'
export type { IClientesAdminService } from './dominio/puertos/IClientesAdminService'
