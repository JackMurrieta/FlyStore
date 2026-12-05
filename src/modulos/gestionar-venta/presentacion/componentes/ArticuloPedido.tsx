import { Texto } from '@compartido/ui'
import type { ArticuloPedidoTs } from '../../dominio/InformacionPedidoTs'
import { combos, formatearMonto, piezas } from '../formato'
import { FotoProducto } from './Elementos'
import estilos from './venta.module.css'

/**
 * Artículo del pedido en «Tu pedido», la confirmación y «Mis pedidos». Un combo muestra su precio
 * por combo y, debajo, cada producto que incluye con la cantidad que se entrega.
 */
export function ArticuloPedido({ articulo }: { readonly articulo: ArticuloPedidoTs }) {
  const combo = articulo.piezasCombo
  return (
    <li className={estilos.articulo}>
      <FotoProducto url={articulo.imagenUrl} alt="" tamano={48} />
      <div>
        <Texto variante="etiqueta">{combo ? `Combo · ${articulo.nombre}` : articulo.nombre}</Texto>
        <Texto variante="mini" tono="secundario">
          {combo
            ? `${combos(articulo.cantidad)} · ${formatearMonto(articulo.precioFinal)} por combo`
            : `${piezas(articulo.cantidad, true)} · ${formatearMonto(articulo.precioFinal)} c/u`}
        </Texto>
        {combo && (
          <ul className={estilos.articuloPiezas} aria-label={`Incluye el combo ${articulo.nombre}`}>
            {combo.map((pieza, indice) => (
              <li key={`${pieza.nombre}-${indice}`}>
                <Texto variante="mini">{pieza.cantidad}×</Texto>
                <Texto variante="mini">{pieza.nombre} · {pieza.descripcionVariante}</Texto>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Texto variante="etiqueta-fuerte">{formatearMonto(articulo.subtotal)}</Texto>
    </li>
  )
}
