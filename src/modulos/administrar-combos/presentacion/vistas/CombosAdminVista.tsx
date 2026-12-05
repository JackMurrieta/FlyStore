/**
 * /admin/combos · Combos armados por el personal: alta, edición, activar o desactivar y baja.
 * La baja borra el combo si nadie lo ha comprado; si ya está en pedidos, el backend lo desactiva.
 * ADMIN y EMPLEADO.
 */

import { useState } from 'react'
import { contenedor } from '@app/contenedor'
import { Boton, Dialogo, Icono, Insignia } from '@compartido/ui'
import { AvisosAdmin, PaginaAdmin, VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import { ETIQUETA_VIGENCIA, type ComboAdminTs } from '../../dominio/ComboAdminTs'
import { totalPiezas } from '../../dominio/ReglasCombo'
import { useCombosAdmin } from '../hooks/useCombosAdmin'
import { formatearFecha, formatearMonto } from '../formato'
import { DialogoCombo } from './DialogoCombo'
import estilos from './combos.module.css'

type Edicion = { readonly combo: ComboAdminTs | null } | null

export default function CombosAdminVista() {
  const vm = useCombosAdmin(contenedor.modelosAdmin.combos)
  const [edicion, setEdicion] = useState<Edicion>(null)
  const [porDarDeBaja, setPorDarDeBaja] = useState<ComboAdminTs | null>(null)

  const abrir = (combo: ComboAdminTs | null) => {
    vm.limpiarAvisos()
    setEdicion({ combo })
  }

  return (
    <PaginaAdmin titulo="Combos"
      descripcion="Varios productos con color y talla fijos a un precio especial. El cliente los ve en «Combos» y en el inicio, y los agrega a su carrito."
      acciones={<Boton variante="primario" icono={<Icono nombre="plus" tamano={18} />} onClick={() => abrir(null)}>Nuevo combo</Boton>}>

      <AvisosAdmin error={edicion ? null : vm.error} mensaje={vm.mensaje} alCerrar={vm.limpiarAvisos} />

      {vm.cargando && vm.combos.length === 0 ? (
        <p className={admin.ayuda}>Cargando combos…</p>
      ) : vm.combos.length === 0 ? (
        <VacioAdmin icono="gift" titulo="Sin combos" accion={<Boton variante="secundario" onClick={() => abrir(null)}>Crear el primero</Boton>}>
          Arma un combo con productos que se venden juntos y ponle un precio especial.
        </VacioAdmin>
      ) : (
        <div className={admin.tablaContenedor}>
          <table className={admin.tabla}>
            <caption className={admin.soloLectores}>{vm.combos.length} combos</caption>
            <thead>
              <tr><th>Combo</th><th>Precio</th><th>Vigencia</th><th>Estado</th><th>Pedidos</th><th><span className={admin.soloLectores}>Acciones</span></th></tr>
            </thead>
            <tbody>
              {vm.combos.map((combo) => (
                <tr key={combo.id} className={combo.activo ? '' : admin.inactiva}>
                  <td>
                    <div className={admin.conMiniatura}>
                      <span className={admin.miniatura} aria-hidden="true">
                        {combo.imagenUrl || combo.piezas[0]?.imagenUrl
                          ? <img src={combo.imagenUrl ?? combo.piezas[0]?.imagenUrl ?? ''} alt="" loading="lazy" />
                          : <Icono nombre="package" tamano={18} />}
                      </span>
                      <div className={admin.celdaPrincipal}>
                        <strong>{combo.nombre}</strong>
                        <small className={estilos.piezasResumen}>
                          {totalPiezas(combo.piezas)} piezas · {combo.piezas.map((p) => `${p.cantidad}× ${p.producto}${p.descripcion ? ` (${p.descripcion})` : ''}`).join(', ')}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td className={admin.numero}>
                    <div className={admin.celdaPrincipal}>
                      <strong>{formatearMonto(combo.precio)}</strong>
                      {combo.precioRegular > combo.precio && <small className={estilos.precioRegular}>{formatearMonto(combo.precioRegular)}</small>}
                    </div>
                  </td>
                  <td>
                    <div className={admin.celdaPrincipal}>
                      <span>{ETIQUETA_VIGENCIA[combo.vigencia]}</span>
                      {(combo.fechaInicio || combo.fechaFin) && (
                        <small>{combo.fechaInicio ? formatearFecha(combo.fechaInicio) : '…'} – {combo.fechaFin ? formatearFecha(combo.fechaFin) : 'sin fin'}</small>
                      )}
                    </div>
                  </td>
                  <td>
                    {!combo.activo ? <Insignia tono="neutro">Inactivo</Insignia>
                      : combo.enVenta ? <Insignia tono="exito">En la tienda</Insignia>
                        : <Insignia tono="advertencia" >{combo.vigencia === 'VIGENTE' ? 'Pieza sin publicar' : 'No visible'}</Insignia>}
                  </td>
                  <td className={admin.numero}>{combo.pedidos}</td>
                  <td>
                    <div className={admin.celdaAcciones}>
                      <Boton variante="fantasma" icono={<Icono nombre="pencil" tamano={16} />}
                        aria-label={`Editar ${combo.nombre}`} onClick={() => abrir(combo)}>Editar</Boton>
                      <Boton variante="fantasma" icono={<Icono nombre={combo.activo ? 'eye-off' : 'eye'} tamano={16} />} disabled={vm.guardando}
                        aria-label={`${combo.activo ? 'Desactivar' : 'Activar'} ${combo.nombre}`}
                        onClick={() => { vm.limpiarAvisos(); void vm.cambiarActivo(combo, !combo.activo) }}>
                        {combo.activo ? 'Desactivar' : 'Activar'}
                      </Boton>
                      <Boton variante="fantasma" icono={<Icono nombre="trash" tamano={16} />} disabled={vm.guardando}
                        aria-label={`Dar de baja ${combo.nombre}`} onClick={() => { vm.limpiarAvisos(); setPorDarDeBaja(combo) }}>
                        {combo.pedidos > 0 ? 'Dar de baja' : 'Eliminar'}
                      </Boton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {edicion && (
        <DialogoCombo combo={edicion.combo} guardando={vm.guardando} error={vm.error} validar={vm.validar}
          alGuardar={(borrador) => vm.guardar(edicion.combo, borrador)} alCerrar={() => setEdicion(null)}
          buscarProductos={vm.buscarProductos} obtenerProducto={vm.obtenerProducto} />
      )}

      <Dialogo abierto={porDarDeBaja !== null} alCerrar={() => setPorDarDeBaja(null)}
        titulo={porDarDeBaja && porDarDeBaja.pedidos > 0 ? '¿Dar de baja el combo?' : '¿Eliminar el combo?'} icono="trash" tonoIcono="peligro">
        <p className={admin.ayuda}>
          {porDarDeBaja && porDarDeBaja.pedidos > 0
            ? `«${porDarDeBaja.nombre}» está en ${porDarDeBaja.pedidos} ${porDarDeBaja.pedidos === 1 ? 'pedido' : 'pedidos'}, así que no se borra: se desactiva y deja de mostrarse en la tienda. Los pedidos conservan lo que se compró.`
            : `«${porDarDeBaja?.nombre ?? ''}» se borra y se quita de los carritos donde esté. No se puede deshacer.`}
        </p>
        <div className={admin.botonesFormulario}>
          <Boton variante="fantasma" onClick={() => setPorDarDeBaja(null)}>Cancelar</Boton>
          <Boton variante="peligroSolido" cargando={vm.guardando}
            onClick={() => { if (porDarDeBaja) void vm.darDeBaja(porDarDeBaja).then(() => setPorDarDeBaja(null)) }}>
            {porDarDeBaja && porDarDeBaja.pedidos > 0 ? 'Desactivar' : 'Eliminar'}
          </Boton>
        </div>
      </Dialogo>
    </PaginaAdmin>
  )
}
