import { Texto } from '@compartido/ui'
import type { InformacionPedidoTs } from '../../dominio/InformacionPedidoTs'
import { etiquetaAhorro, formatearDescuento, formatearMonto, formatearTotal } from '../formato'
import { Divisor, FilaResumen } from './Elementos'
import estilos from './venta.module.css'
import { ArticuloPedido } from './ArticuloPedido'

/** Panel lateral «Tu pedido» (B2, B3, B4, B5, S3). */
export function ResumenPedido({ informacion }: { readonly informacion: InformacionPedidoTs }) {
  return (
    <aside className={estilos.tarjetaResumen} data-compacta="true" aria-labelledby="titulo-tu-pedido">
      <Texto variante="h3" como="h2" id="titulo-tu-pedido">Tu pedido</Texto>
      <ul className={estilos.articulos}>
        {informacion.articulos.map((articulo) => <ArticuloPedido key={articulo.idDetalle} articulo={articulo} />)}
      </ul>
      <Divisor />
      <FilaResumen etiqueta="Piezas" valor={informacion.totalPiezas} />
      <FilaResumen etiqueta="Esquema aplicado" valor={informacion.etiquetaEsquema} />
      {informacion.ahorroPorEsquema > 0 && (
        <FilaResumen etiqueta={etiquetaAhorro(informacion.etiquetaEsquema)} valor={formatearDescuento(informacion.ahorroPorEsquema)} tipo="descuento" />
      )}
      {informacion.descuentosCodigo.map((descuento, indice) => (
        <FilaResumen key={`${descuento.codigo}-${indice}`} etiqueta={`Código ${descuento.codigo} · ${descuento.producto}`}
          valor={formatearDescuento(descuento.monto)} tipo="descuento" />
      ))}
      {informacion.costoEnvio > 0 && <FilaResumen etiqueta="Envío" valor={formatearMonto(informacion.costoEnvio)} />}
      <Divisor />
      <FilaResumen etiqueta="Total" valor={formatearTotal(informacion.total)} tipo="total" />
    </aside>
  )
}
