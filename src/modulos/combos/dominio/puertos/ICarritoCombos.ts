/**
 * Lo único que los combos necesitan del carrito (CU-02): agregar combos. Lo implementa app/contenedor.ts
 * con el modelo del pedido en curso, que crea el PedidoVenta PENDIENTE si no existe.
 * Rechaza con ErrorApi (401 sin sesión, 403 si no es cliente, 400 sin stock o si ya no está a la venta).
 */
export interface ICarritoCombos {
  agregar(idCombo: number, cantidad: number): Promise<void>
}
