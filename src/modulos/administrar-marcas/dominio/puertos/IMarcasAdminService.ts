/**
 * Puerto: marcas del catálogo para el panel. Lo implementa MarcasAdminHttpService.
 * Habla en tipos Ts; lanza ErrorApi ante respuestas 4xx/5xx.
 */

import type { BorradorMarcaTs, MarcaAdminTs } from '../MarcaAdminTs'

export interface IMarcasAdminService {
  /** GET /api/admin/marcas */
  listar(): Promise<MarcaAdminTs[]>
  /** POST /api/admin/marcas (multipart) · 409 si el nombre ya existe */
  crear(borrador: BorradorMarcaTs): Promise<MarcaAdminTs>
  /** PUT /api/admin/marcas/{id} (multipart) */
  editar(id: number, borrador: BorradorMarcaTs): Promise<MarcaAdminTs>
  /** DELETE /api/admin/marcas/{id} · 409 si tiene productos */
  eliminar(id: number): Promise<void>
}
