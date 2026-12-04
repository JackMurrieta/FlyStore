/**
 * Puerto: subcategorías del catálogo para el panel. Lo implementa SubcategoriasAdminHttpService.
 * Habla en tipos Ts; lanza ErrorApi ante respuestas 4xx/5xx.
 */

import type { BorradorSubcategoriaTs, LineaSubcategoriasTs, SubcategoriaAdminTs } from '../SubcategoriaAdminTs'

export interface ISubcategoriasAdminService {
  /** GET /api/admin/subcategorias · líneas con sus subcategorías */
  listar(): Promise<LineaSubcategoriasTs[]>
  /** POST /api/admin/subcategorias · 409 si el nombre ya existe en la línea */
  crear(borrador: BorradorSubcategoriaTs): Promise<SubcategoriaAdminTs>
  /** PUT /api/admin/subcategorias/{id} · 409 si cambia de línea con productos */
  editar(id: number, borrador: BorradorSubcategoriaTs): Promise<SubcategoriaAdminTs>
  /** DELETE /api/admin/subcategorias/{id} · 409 si tiene productos */
  eliminar(id: number): Promise<void>
}
