import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { DetallePedidoDTO } from './dto/DetallePedidoDTO'
import type { PedidoVentaDTO } from './dto/PedidoVentaDTO'
import { PedidoVentaMapper } from './mappers/PedidoVentaMapper'
import { crearModelosVenta } from './ModelosVenta'
import { gatewayFalso, pedidoFigma } from '../pruebas/fixturesVenta'
import { LineaCarrito } from '../presentacion/componentes/LineaCarrito'

/** Línea de combo como la manda el backend: precio del combo, sin variante, piezas aparte. */
function lineaCombo(disponible = true): DetallePedidoDTO {
  return {
    id: 9, varianteProductoId: null, productoNombre: 'Kit invierno', marca: '', tipoTalla: '', talla: '', color: null,
    imagenUrl: '/kit.webp', cantidad: 2, existencia: 3, tipoPrecio: 'COMBO', precioBase: 650, precioUnitario: 650,
    descuentoUnitario: 0, codigoDescuento: null, subtotal: 1300,
    combo: {
      comboId: 500, nombre: 'Kit invierno', disponible,
      piezas: [
        { varianteProductoId: 10, productoNombre: 'Gorra 9FORTY', marca: 'New Era', tipoTalla: 'Talla', talla: 'Única', color: 'Rojo', imagenUrl: null, cantidadPorCombo: 2, existencia: 8 },
        { varianteProductoId: 20, productoNombre: 'Sudadera Fly', marca: 'Fly', tipoTalla: 'Talla', talla: 'M', color: 'Negro', imagenUrl: null, cantidadPorCombo: 1, existencia: 3 },
      ],
    },
  }
}

function pedidoConCombo(disponible = true): PedidoVentaDTO {
  return { ...pedidoFigma(), detalles: [lineaCombo(disponible), ...pedidoFigma().detalles.slice(0, 1)] }
}

describe('Combos en el carrito', () => {
  it('la línea de combo se cobra a su precio y lista sus productos con la cantidad total', () => {
    const carrito = PedidoVentaMapper.convertirPedidoVentaDTOaCarritoTs(pedidoConCombo())
    const combo = carrito.lineas[0]!
    expect(combo).toMatchObject({ varianteProductoId: null, nombre: 'Kit invierno', precioFinal: 650, subtotal: 1300, etiquetaEsquema: 'Combo', codigoDescuento: null })
    expect(combo.descripcionVariante).toBe('3 piezas por combo')
    expect(combo.combo?.piezas.map((p) => [p.nombre, p.descripcionVariante, p.cantidadTotal])).toEqual([
      ['Gorra 9FORTY', 'Talla: Única · Color: Rojo', 4],
      ['Sudadera Fly', 'Talla: M · Color: Negro', 2],
    ])
    expect(carrito.combosNoDisponibles).toBe(0)
    expect(PedidoVentaMapper.convertirPedidoVentaDTOaCarritoTs(pedidoConCombo(false)).combosNoDisponibles).toBe(1)

    const informacion = PedidoVentaMapper.convertirPedidoVentaDTOaInformacionPedidoTs(pedidoConCombo())
    expect(informacion.articulos[0]?.piezasCombo).toEqual([
      { nombre: 'Gorra 9FORTY', descripcionVariante: 'Talla: Única · Color: Rojo', imagenUrl: null, cantidad: 4 },
      { nombre: 'Sudadera Fly', descripcionVariante: 'Talla: M · Color: Negro', imagenUrl: null, cantidad: 2 },
    ])
    expect(informacion.articulos[1]?.piezasCombo).toBeNull()
  })

  it('cambiar o quitar un combo usa su endpoint, no el de la variante', async () => {
    const gateway = gatewayFalso()
    vi.mocked(gateway.obtenerPedidoVentaEnCurso).mockResolvedValue(pedidoConCombo())
    vi.mocked(gateway.actualizarCantidadCombo).mockResolvedValue(pedidoFigma())
    const { pedidoEnCurso } = crearModelosVenta(gateway)
    const carrito = await pedidoEnCurso.obtenerPedidoVentaEnCurso('7')
    await pedidoEnCurso.quitarLinea(carrito!.lineas[0]!)
    expect(gateway.actualizarCantidadCombo).toHaveBeenCalledWith({ comboId: 500, cantidad: 0 })
    expect(gateway.actualizarCantidad).not.toHaveBeenCalled()

    vi.mocked(gateway.agregarComboAlCarrito).mockResolvedValue(pedidoConCombo())
    const actualizado = await pedidoEnCurso.agregarComboAlCarrito(500, 2)
    expect(gateway.agregarComboAlCarrito).toHaveBeenCalledWith({ comboId: 500, cantidad: 2 })
    expect(actualizado.lineas[0]?.combo?.comboId).toBe(500)
  })

  it('pinta el bloque del combo con sus productos y avisa si ya no está disponible', async () => {
    const [linea] = PedidoVentaMapper.convertirPedidoVentaDTOaCarritoTs(pedidoConCombo(false)).lineas
    const cambiarCantidad = vi.fn()
    const user = userEvent.setup()
    render(<ul><LineaCarrito linea={linea!} deshabilitado={false} cambiarCantidad={cambiarCantidad} solicitarEliminar={vi.fn()} /></ul>)

    expect(screen.getByText('Combo')).toBeInTheDocument()
    expect(screen.getByText('$650 por combo')).toBeInTheDocument()
    const piezas = screen.getByRole('list', { name: 'Productos del combo Kit invierno' })
    expect(piezas).toHaveTextContent('Gorra 9FORTY')
    expect(piezas).toHaveTextContent('×4')
    expect(screen.getByRole('alert')).toHaveTextContent('Este combo ya no está disponible')
    expect(screen.getByRole('button', { name: 'Agregar un combo' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Quitar un combo' }))
    expect(cambiarCantidad).toHaveBeenCalledWith(linea, 1)
  })
})
