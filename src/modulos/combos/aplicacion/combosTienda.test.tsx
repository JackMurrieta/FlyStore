import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ErrorApi } from '@infraestructura/http/ErrorApi'
import type { ComboTiendaTs, ComboPendienteTs } from '../dominio/ComboTiendaTs'
import type { ICombosTiendaService } from '../dominio/puertos/ICombosTiendaService'
import type { IComboPendiente } from '../dominio/puertos/IComboPendiente'
import { ComboTiendaMapper } from './mappers/ComboTiendaMapper'
import { DetalleComboModel, MENSAJE_PERSONAL_COMBO } from './DetalleComboModel'
import { CombosTiendaModel } from './CombosTiendaModel'
import { FilaCombos } from '../presentacion/componentes/FilaCombos'

const kit: ComboTiendaTs = ComboTiendaMapper.aComboTs({
  id: 500, nombre: 'Kit invierno', descripcion: null, precio: 650, precio_regular: 900, ahorro: 250, imagen_url: null, disponibles: 3,
  piezas: [
    { variante_producto_id: 10, id_producto: 1, clave: 'G-1', producto: 'Gorra 9FORTY', marca: 'New Era', color: 'Rojo', tipo_talla: 'Talla', talla: 'Única', imagen_url: '/gorra.webp', cantidad: 2, existencia: 8, en_venta: true, precio_base: 150 },
    { variante_producto_id: 20, id_producto: 2, clave: 'S-1', producto: 'Sudadera Fly', marca: 'Fly', color: 'Negro', tipo_talla: 'Talla', talla: 'M', imagen_url: null, cantidad: 1, existencia: 3, en_venta: true, precio_base: 600 },
  ],
})

function memoria(): IComboPendiente & { valor: ComboPendienteTs | null } {
  return {
    valor: null,
    guardar(p) { this.valor = p },
    obtener() { return this.valor },
    limpiar() { this.valor = null },
  }
}

function modelo(agregar = vi.fn(async () => undefined)) {
  const service: ICombosTiendaService = { listar: vi.fn(async () => [kit]), obtener: vi.fn(async () => kit) }
  const pendientes = memoria()
  return { detalle: new DetalleComboModel(service, { agregar }, pendientes), agregar, pendientes, service }
}

describe('Combos en la tienda', () => {
  it('el mapper usa la foto de la primera pieza si el combo no tiene y describe color y talla', () => {
    expect(kit.imagenUrl).toBe('/gorra.webp')
    expect(kit.totalPiezas).toBe(3)
    expect(kit.piezas.map((p) => p.descripcion)).toEqual(['Color: Rojo', 'Color: Negro · Talla: M'])
  })

  it('sin sesión guarda el combo pendiente y al volver con sesión lo agrega', async () => {
    const { detalle, agregar, pendientes } = modelo()
    await detalle.cargar(500)
    detalle.cambiarCantidad(9)
    expect(detalle.obtenerEstado().cantidad).toBe(3) // no más de lo que alcanza con el stock
    await detalle.agregarAlCarrito('anonimo')
    expect(detalle.obtenerEstado().pideSesion).toBe(true)
    expect(pendientes.valor).toEqual({ idCombo: 500, cantidad: 3 })
    expect(agregar).not.toHaveBeenCalled()

    await detalle.completarPendiente('cliente')
    expect(agregar).toHaveBeenCalledWith(500, 3)
    expect(detalle.obtenerEstado().agregado).toEqual({ nombre: 'Kit invierno', cantidad: 3 })
    expect(pendientes.valor).toBeNull()
  })

  it('el personal no compra y un error del backend se muestra en el detalle', async () => {
    const { detalle } = modelo(vi.fn(async () => { throw new ErrorApi('Solo hay 1 pieza disponible de Sudadera Fly', 'VALIDACION', undefined, undefined, 400) }))
    await detalle.cargar(500)
    await detalle.agregarAlCarrito('personal')
    expect(detalle.obtenerEstado().errorAgregar).toBe(MENSAJE_PERSONAL_COMBO)
    await detalle.agregarAlCarrito('cliente')
    expect(detalle.obtenerEstado().errorAgregar).toBe('Solo hay 1 pieza disponible de Sudadera Fly')
  })

  it('un combo que ya no está a la venta se marca como error de negocio', async () => {
    const service: ICombosTiendaService = {
      listar: vi.fn(), obtener: vi.fn(async () => { throw new ErrorApi('El combo no existe', 'NEGOCIO', undefined, undefined, 404) }),
    }
    const detalle = new DetalleComboModel(service, { agregar: vi.fn() }, memoria())
    await detalle.cargar(9)
    expect(detalle.obtenerEstado().error).toEqual({ mensaje: 'El combo no existe', tipo: 'negocio' })
  })

  it('la fila del inicio solo aparece si hay combos', async () => {
    const vacia = new CombosTiendaModel({ listar: vi.fn(async () => []), obtener: vi.fn() })
    const { container } = render(<MemoryRouter><FilaCombos modelo={vacia} /></MemoryRouter>)
    await vi.waitFor(() => expect(vacia.obtenerEstado().cargado).toBe(true))
    expect(container).toBeEmptyDOMElement()

    const conCombos = new CombosTiendaModel({ listar: vi.fn(async () => [kit]), obtener: vi.fn() })
    render(<MemoryRouter><FilaCombos modelo={conCombos} /></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'Combos' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Combo Kit invierno' })).toHaveTextContent('−28%')
    expect(screen.getByRole('link', { name: /Ver todos/ })).toHaveAttribute('href', '/combos')
  })
})
