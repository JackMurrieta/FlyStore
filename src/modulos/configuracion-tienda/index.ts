/**
 * Exportaciones públicas del módulo configuracion-tienda (panel «Administrar tienda», solo ADMIN).
 * El contenedor importa las rutas profundas; las vistas se cargan con lazy().
 */

export { default as ConfiguracionVista } from './presentacion/vistas/ConfiguracionVista'
export { CuentasBancariasModel } from './aplicacion/CuentasBancariasModel'
export { CuentasBancariasHttpService } from './infraestructura/CuentasBancariasHttpService'
export type { ICuentasBancariasService } from './dominio/puertos/ICuentasBancariasService'
