/**
 * Exportaciones públicas del módulo combos (tienda). Las vistas se cargan con lazy().
 */

export { default as CombosVista } from './presentacion/vistas/CombosVista'
export { default as DetalleComboVista } from './presentacion/vistas/DetalleComboVista'
export { FilaCombos } from './presentacion/componentes/FilaCombos'
export { crearModelosCombos, type ModelosCombos } from './aplicacion/ModelosCombos'
export { CombosTiendaHttpService } from './infraestructura/CombosTiendaHttpService'
export { ComboPendienteStorage } from './infraestructura/ComboPendienteStorage'
export { rutasCombos } from './presentacion/rutasCombos'
