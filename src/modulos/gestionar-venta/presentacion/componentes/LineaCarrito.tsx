import { Icono, Insignia, Texto } from '@compartido/ui'
import type { LineaCarritoTs } from '../../dominio/CarritoTs'
import { formatearMonto } from '../formato'
import { FotoProducto } from './Elementos'
import estilos from './venta.module.css'

interface Props {
  readonly linea: LineaCarritoTs
  readonly deshabilitado: boolean
  /** Nueva cantidad de la línea: piezas de un producto o combos de un combo. */
  readonly cambiarCantidad: (linea: LineaCarritoTs, cantidad: number) => void
  readonly solicitarEliminar: (linea: LineaCarritoTs) => void
}

/**
 * «Línea de carrito» del Figma (148:207). Con código aplicado muestra la etiqueta y el subtotal anterior.
 * Un combo se ve como bloque: encabezado con su precio y cantidad, y sus productos por separado debajo.
 */
export function LineaCarrito({ linea, deshabilitado, cambiarCantidad, solicitarEliminar }: Props) {
  const codigo = linea.codigoDescuento
  const combo = linea.combo
  const sinExistencia = linea.existencia !== null && linea.cantidad > linea.existencia
  const tope = linea.existencia !== null && linea.cantidad >= linea.existencia
  return (
    <li data-fly-reveal className={estilos.linea} data-con-codigo={Boolean(codigo)}
      data-alerta={sinExistencia || (combo !== null && !combo.disponible)} data-combo={combo !== null}>
      <FotoProducto url={linea.imagenUrl} alt={linea.nombre} tamano={88} />
      <div className={estilos.infoLinea}>
        {combo
          ? <span className={estilos.insigniaCombo}><Insignia tono="info">Combo</Insignia></span>
          : <Texto variante="sobretitulo" tono="secundario">{linea.marca}</Texto>}
        <Texto variante="etiqueta-fuerte">{linea.nombre}</Texto>
        <Texto variante="cuerpo-s" tono="secundario">{linea.descripcionVariante}</Texto>
        <Texto variante="cuerpo-s">
          {combo
            ? `${formatearMonto(linea.precioFinal)} por combo`
            : codigo
              ? `${formatearMonto(linea.precioFinal)} c/u · ${linea.etiquetaEsquema} ${formatearMonto(linea.precioEsquema)} − ${codigo.etiquetaValor}`
              : `${formatearMonto(linea.precioFinal)} c/u · precio ${linea.etiquetaEsquema}`}
        </Texto>
        {codigo && (
          <Texto variante="mini" className={estilos.etiquetaCodigo}>
            <Icono nombre="tag" tamano={12} /> {codigo.codigo} · −{codigo.etiquetaValor} en este producto
          </Texto>
        )}
        {combo && !combo.disponible && (
          <Texto variante="mini" className={estilos.ayudaError} role="alert">
            <Icono nombre="alert-circle" tamano={14} />
            Este combo ya no está disponible. Quítalo para continuar.
          </Texto>
        )}
        {sinExistencia && (
          <Texto variante="mini" className={estilos.ayudaError} role="alert">
            <Icono nombre="alert-circle" tamano={14} />
            {combo
              ? `Solo alcanzan las piezas para ${linea.existencia} ${linea.existencia === 1 ? 'combo' : 'combos'}`
              : `Solo quedan ${linea.existencia} piezas disponibles`}
          </Texto>
        )}
      </div>
      <div className={estilos.lineaControles}>
        <div className={estilos.cantidad} role="group" aria-label={`Cantidad de ${linea.nombre}`}>
          <button type="button" aria-label={combo ? 'Quitar un combo' : 'Quitar una pieza'}
            disabled={deshabilitado || linea.cantidad <= 1}
            onClick={() => cambiarCantidad(linea, linea.cantidad - 1)}>
            <Icono nombre="minus" tamano={16} />
          </button>
          <output className="fly-etiqueta-fuerte" aria-live="polite">{linea.cantidad}</output>
          <button type="button" aria-label={combo ? 'Agregar un combo' : 'Agregar una pieza'}
            disabled={deshabilitado || tope || (combo !== null && !combo.disponible)}
            onClick={() => cambiarCantidad(linea, linea.cantidad + 1)}>
            <Icono nombre="plus" tamano={16} />
          </button>
        </div>
        <div className={estilos.importe}>
          {codigo && <Texto variante="mini" className={estilos.importeAnterior}>{formatearMonto(linea.subtotalSinCodigo)}</Texto>}
          <Texto variante="precio">{formatearMonto(linea.subtotal)}</Texto>
        </div>
        <button type="button" className={estilos.botonIcono} aria-label={`Eliminar ${linea.nombre}`}
          disabled={deshabilitado} onClick={() => solicitarEliminar(linea)}>
          <Icono nombre="trash" tamano={18} />
        </button>
      </div>
      {combo && (
        <ul className={estilos.piezasCombo} aria-label={`Productos del combo ${linea.nombre}`}>
          {combo.piezas.map((pieza) => (
            <li key={pieza.varianteProductoId} className={estilos.piezaCombo}>
              <FotoProducto url={pieza.imagenUrl} alt="" tamano={44} />
              <div className={estilos.infoLinea}>
                {pieza.marca && <Texto variante="mini" tono="secundario">{pieza.marca}</Texto>}
                <Texto variante="etiqueta">{pieza.nombre}</Texto>
                <Texto variante="mini" tono="secundario">{pieza.descripcionVariante}</Texto>
              </div>
              <Texto variante="etiqueta-fuerte" className={estilos.cantidadPieza}
                aria-label={`${pieza.cantidadTotal} ${pieza.cantidadTotal === 1 ? 'pieza' : 'piezas'}`}>
                ×{pieza.cantidadTotal}
              </Texto>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
