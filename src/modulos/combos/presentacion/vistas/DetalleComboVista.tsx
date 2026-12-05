/**
 * /combos/:id · Detalle de un combo: sus productos por separado (color, talla y cantidad), precio del
 * combo con el ahorro, cantidad y «Agregar al carrito». Sin sesión pide entrar y al volver lo agrega.
 */

import { useEffect } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { contenedor } from '@app/contenedor'
import { Icono } from '@compartido/ui'
import { DialogoSesionRequerida } from '@compartido/sesion'
import { RUTAS_CUENTA } from '@compartido/config/marca'
import { PaginaTienda } from '@modulos/consultar-catalogo/presentacion/componentes/PaginaTienda'
import { BotonAgregarCarrito } from '@modulos/consultar-catalogo/presentacion/componentes/BotonAgregarCarrito'
import { ErrorCatalogo, EstadoCatalogo } from '@modulos/consultar-catalogo/presentacion/componentes/EstadosCatalogo'
import { rutasTienda } from '@modulos/consultar-catalogo/presentacion/rutasTienda'
import { formatearPrecio } from '@modulos/consultar-catalogo/presentacion/formato'
import detalle from '@modulos/consultar-catalogo/presentacion/componentes/detalle.module.css'
import tienda from '@modulos/consultar-catalogo/presentacion/componentes/tienda.module.css'
import { MENSAJE_PERSONAL_COMBO } from '../../aplicacion/DetalleComboModel'
import { porcentajeAhorro } from '../../dominio/ReglasCombos'
import { useDetalleCombo } from '../hooks/useDetalleCombo'
import { rutasCombos } from '../rutasCombos'
import estilos from '../componentes/combos.module.css'

export default function DetalleComboVista() {
  const { id } = useParams<{ id: string }>()
  const [parametros, setParametros] = useSearchParams()
  const idCombo = Number(id)
  const volviendoDeSesion = parametros.get('agregar') === '1'
  const vm = useDetalleCombo(contenedor.modelosCombos.detalle, idCombo, volviendoDeSesion)
  const navegar = useNavigate()

  // «agregar=1» solo sirve una vez: se quita de la URL al completar (o al fallar) el agregado.
  useEffect(() => {
    if (volviendoDeSesion && (vm.agregado || vm.errorAgregar)) {
      const siguiente = new URLSearchParams(parametros)
      siguiente.delete('agregar')
      setParametros(siguiente, { replace: true })
    }
  }, [volviendoDeSesion, vm.agregado, vm.errorAgregar, parametros, setParametros])

  const { agregado, cerrarAgregado } = vm
  useEffect(() => {
    if (!agregado) return
    const temporizador = window.setTimeout(cerrarAgregado, 6000)
    return () => window.clearTimeout(temporizador)
  }, [agregado, cerrarAgregado])

  const combo = vm.combo
  const disponible = Boolean(combo && combo.disponibles > 0)
  const porcentaje = combo ? porcentajeAhorro(combo.precio, combo.precioRegular) : 0

  return (
    <PaginaTienda migas={[{ etiqueta: 'Combos', ruta: rutasCombos.lista() }, { etiqueta: combo?.nombre ?? 'Combo' }]}>
      <button type="button" className={detalle.regresar} onClick={() => navegar(rutasCombos.lista())}>
        <Icono nombre="chevron-left" tamano={18} /> Ver todos los combos
      </button>

      {vm.error && !vm.cargando ? (
        vm.error.tipo === 'negocio' ? (
          <EstadoCatalogo icono="package" titulo="Este combo ya no está disponible"
            acciones={<Link to={rutasCombos.lista()} className={tienda.botonSecundario}>Ver otros combos</Link>}>
            Puede que se haya terminado o que la tienda lo haya retirado.
          </EstadoCatalogo>
        ) : (
          <ErrorCatalogo mensaje={vm.error.mensaje} alReintentar={() => void vm.reintentar()} />
        )
      ) : !combo ? (
        <p className={detalle.descripcion} aria-busy="true">Cargando combo…</p>
      ) : (
        <div className={detalle.ficha}>
          <div className={estilos.fotoCombo}>
            {combo.imagenUrl ? <img src={combo.imagenUrl} alt={combo.nombre} /> : <Icono nombre="package" tamano={48} />}
          </div>

          <section data-fly-reveal className={detalle.info} aria-labelledby="nombre-combo">
            <span className={detalle.sobretitulo}>Combo · {combo.totalPiezas} piezas</span>
            <h1 id="nombre-combo" className={detalle.nombre}>{combo.nombre}</h1>
            <div className={detalle.estadoFila}>
              {disponible ? (
                <span className={detalle.disponible}>
                  <Icono nombre="check-circle" tamano={14} /> Disponible · alcanza para {combo.disponibles} {combo.disponibles === 1 ? 'combo' : 'combos'}
                </span>
              ) : (
                <span className={detalle.agotado}><Icono nombre="ban" tamano={14} /> Agotado</span>
              )}
            </div>
            {combo.descripcion && <p className={detalle.descripcion}>{combo.descripcion}</p>}

            <div className={estilos.precioCombo} aria-label="Precio del combo">
              <strong>{formatearPrecio(combo.precio)}</strong>
              {combo.ahorro > 0 && <s>{formatearPrecio(combo.precioRegular)}</s>}
              {combo.ahorro > 0 && (
                <span className={estilos.ahorro}>Ahorras {formatearPrecio(combo.ahorro)}{porcentaje > 0 ? ` (${porcentaje}%)` : ''}</span>
              )}
            </div>

            <hr className={detalle.separador} />

            <section aria-labelledby="titulo-incluye" className={estilos.encabezado}>
              <h2 id="titulo-incluye" className={detalle.sobretitulo}>Incluye</h2>
              <ul className={estilos.piezas}>
                {combo.piezas.map((pieza) => (
                  <li key={pieza.varianteProductoId} className={estilos.pieza}>
                    {pieza.imagenUrl
                      ? <img src={pieza.imagenUrl} alt="" loading="lazy" />
                      : <span className={estilos.piezaSinFoto}><Icono nombre="image" tamano={20} /></span>}
                    <div className={estilos.piezaInfo}>
                      {pieza.marca && <small>{pieza.marca}</small>}
                      <Link to={rutasTienda.producto(pieza.idProducto)}>{pieza.producto}</Link>
                      {pieza.descripcion && <small>{pieza.descripcion}</small>}
                    </div>
                    <span className={estilos.piezaCantidad} aria-label={`${pieza.cantidad} ${pieza.cantidad === 1 ? 'pieza' : 'piezas'}`}>
                      ×{pieza.cantidad}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <div className={detalle.compra}>
              <div className={detalle.cantidad} role="group" aria-label="Cantidad de combos">
                <button type="button" onClick={() => vm.cambiarCantidad(vm.cantidad - 1)}
                  disabled={vm.cantidad <= 1 || !disponible} aria-label="Quitar un combo">
                  <Icono nombre="minus" tamano={16} />
                </button>
                <input type="number" inputMode="numeric" min={1} max={Math.max(1, combo.disponibles)} value={vm.cantidad}
                  aria-label="Combos" disabled={!disponible} onChange={(e) => vm.cambiarCantidad(Number(e.target.value))} />
                <button type="button" onClick={() => vm.cambiarCantidad(vm.cantidad + 1)}
                  disabled={!disponible || vm.cantidad >= combo.disponibles} aria-label="Agregar un combo">
                  <Icono nombre="plus" tamano={16} />
                </button>
              </div>
              <BotonAgregarCarrito disponible={disponible} deshabilitado={vm.comprador === 'verificando'}
                agregando={vm.agregando} agregado={vm.agregado !== null} alAgregar={() => void vm.agregar()} />
            </div>

            <p className={detalle.subtotal} aria-live="polite">
              {formatearPrecio(combo.precio)} por combo · Subtotal <strong>{formatearPrecio(combo.precio * vm.cantidad)}</strong>
              <span className={detalle.siguiente}>El precio del combo no cambia con el mayoreo ni con códigos de descuento.</span>
            </p>

            {vm.comprador === 'personal' && !vm.errorAgregar && <p className={detalle.avisoPersonal}>{MENSAJE_PERSONAL_COMBO}</p>}
            {vm.errorAgregar && <p className={detalle.error} role="alert"><Icono nombre="alert-circle" tamano={16} /> {vm.errorAgregar}</p>}
          </section>
        </div>
      )}

      {vm.agregado && (
        <div data-fly-cart-confirm className={detalle.toast} role="status">
          <Icono nombre="check-circle" tamano={20} />
          <div>
            <strong>Agregado al carrito</strong>
            <span>Combo {vm.agregado.nombre} × {vm.agregado.cantidad}</span>
          </div>
          <Link to={RUTAS_CUENTA.carrito} className={detalle.toastAccion}>Ver carrito</Link>
          <button type="button" className={detalle.toastCerrar} onClick={vm.cerrarAgregado} aria-label="Cerrar aviso"><Icono nombre="x" tamano={16} /></button>
        </div>
      )}

      <DialogoSesionRequerida
        abierto={vm.pideSesion}
        alCerrar={vm.cerrarDialogoSesion}
        mensaje="Para agregar combos a tu carrito inicia sesión o crea tu cuenta. Al volver lo agregamos por ti."
        rutaRegreso={rutasCombos.combo(idCombo, true)}
        nota="Guardamos el combo y la cantidad que elegiste"
      />
    </PaginaTienda>
  )
}
