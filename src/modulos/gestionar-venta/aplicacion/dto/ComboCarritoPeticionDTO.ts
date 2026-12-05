/**
 * Agregar un combo al pedido en curso (POST) o cambiar cuántos hay (PATCH; 0 lo quita).
 * El backend copia la plantilla del combo a una línea del pedido, a su precio fijo.
 */
export interface ComboCarritoPeticionDTO {
  readonly comboId: number
  readonly cantidad: number
}
