/**
 * Detalle de un cliente en el panel: datos de contacto, tipo de cliente (cambiable), estado de la
 * cuenta, direcciones de entrega y pedidos registrados (cada uno abre su detalle en «Pedidos»).
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Aviso, Boton, Dialogo, Icono, Insignia } from '@compartido/ui'
import admin from '@compartido/ui/admin/admin.module.css'
import { ETIQUETA_ESTADO, esEstadoPedido } from '@modulos/administrar-pedidos/dominio/EstadoPedidoTs'
import { tonoEstado } from '@modulos/administrar-pedidos/presentacion/formato'
import {
  ETIQUETA_TIPO_CLIENTE, TIPOS_CLIENTE, esTipoCliente, type ClienteDetalleTs, type ClienteAdminTs, type TipoClienteTs,
} from '../../dominio/ClienteAdminTs'
import { formatearFecha, formatearMoneda } from '../formato'
import estilos from './ClientesAdminVista.module.css'

export interface DialogoClienteProps {
  readonly detalle: ClienteDetalleTs | null
  readonly cargando: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly mensaje: string | null
  readonly alCambiarTipo: (cliente: ClienteAdminTs, tipo: TipoClienteTs) => Promise<boolean>
  readonly alCambiarEstado: (cliente: ClienteAdminTs, activo: boolean) => Promise<boolean>
  readonly alCerrar: () => void
}

export function DialogoCliente({ detalle, cargando, guardando, error, mensaje, alCambiarTipo, alCambiarEstado, alCerrar }: DialogoClienteProps) {
  const [confirmarBaja, setConfirmarBaja] = useState(false)
  const cliente = detalle?.cliente

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={cliente?.nombreCompleto ?? 'Cliente'} icono="user" alineacion="izquierda" ancho="ancho">
      <div className={admin.formulario}>
        {error && <Aviso tono="error">{error}</Aviso>}
        {mensaje && <Aviso tono="exito">{mensaje}</Aviso>}
        {cargando && !detalle && <p className={admin.ayuda}>Cargando cliente…</p>}

        {cliente && detalle && <>
          <dl className={estilos.datos}>
            <div><dt>Correo</dt><dd>{cliente.correo || '—'}</dd></div>
            <div><dt>Teléfono</dt><dd>{cliente.telefono ?? '—'}</dd></div>
            <div><dt>Registro</dt><dd>{formatearFecha(cliente.fechaRegistro)}</dd></div>
            <div><dt>Cuenta</dt><dd>{cliente.activo ? <Insignia tono="exito">Activa</Insignia> : <Insignia tono="error">Desactivada</Insignia>}</dd></div>
          </dl>

          <div className={admin.campo}>
            <label htmlFor="tipo-cliente">Tipo de cliente</label>
            <select id="tipo-cliente" className={admin.control} value={cliente.tipo} disabled={guardando}
              onChange={(e) => { if (esTipoCliente(e.target.value)) void alCambiarTipo(cliente, e.target.value) }}>
              {TIPOS_CLIENTE.map((tipo) => <option key={tipo} value={tipo}>{ETIQUETA_TIPO_CLIENTE[tipo]}</option>)}
            </select>
            <p className={admin.ayuda}>Define el precio que ve en el catálogo y con el que se cobra su carrito.</p>
          </div>

          <section aria-labelledby="direcciones-cliente">
            <h3 id="direcciones-cliente" className={estilos.subtitulo}>Direcciones de entrega ({detalle.direcciones.length})</h3>
            {detalle.direcciones.length === 0 ? <p className={admin.ayuda}>No tiene direcciones guardadas.</p> : (
              <ul className={estilos.lista}>
                {detalle.direcciones.map((d) => (
                  <li key={d.id}>
                    <span className={estilos.nombreDireccion}>
                      <strong>{d.nombreCompleto}</strong>{d.predeterminada && <Insignia tono="info">Predeterminada</Insignia>}
                    </span>
                    <span>{d.direccion}, {d.ciudad}, {d.estado}</span>
                    <small>{d.telefono}{d.referencias ? ` · ${d.referencias}` : ''}</small>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="pedidos-cliente">
            <h3 id="pedidos-cliente" className={estilos.subtitulo}>Pedidos ({detalle.pedidos.length})</h3>
            {detalle.pedidos.length === 0 ? <p className={admin.ayuda}>Aún no tiene pedidos registrados.</p> : (
              <div className={admin.tablaContenedor}>
                <table className={admin.tabla}>
                  <thead><tr><th>Folio</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead>
                  <tbody>
                    {detalle.pedidos.map((p) => (
                      <tr key={p.folio}>
                        <td><Link to={`/admin/pedidos/${encodeURIComponent(p.folio)}`} className={estilos.enlace}>{p.folio}</Link></td>
                        <td>{formatearFecha(p.fecha)}</td>
                        <td className={admin.numero}>{formatearMoneda(p.total)}</td>
                        <td>{esEstadoPedido(p.estado) ? <Insignia tono={tonoEstado(p.estado)}>{ETIQUETA_ESTADO[p.estado]}</Insignia> : p.estado}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {confirmarBaja ? (
            <Aviso tono="advertencia" titulo="¿Desactivar la cuenta?">
              {cliente.nombreCompleto} no podrá iniciar sesión ni comprar. Sus datos y pedidos se conservan y puedes reactivarla cuando quieras.
              <span className={admin.botonesFormulario}>
                <Boton variante="fantasma" onClick={() => setConfirmarBaja(false)} disabled={guardando}>Cancelar</Boton>
                <Boton variante="peligroSolido" cargando={guardando}
                  onClick={() => void alCambiarEstado(cliente, false).then(() => setConfirmarBaja(false))}>Desactivar</Boton>
              </span>
            </Aviso>
          ) : (
            <div className={admin.botonesFormulario}>
              {cliente.activo
                ? <Boton variante="peligro" icono={<Icono nombre="ban" tamano={16} />} onClick={() => setConfirmarBaja(true)} disabled={guardando}>Desactivar cuenta</Boton>
                : <Boton variante="secundario" icono={<Icono nombre="check" tamano={16} />} cargando={guardando}
                    onClick={() => void alCambiarEstado(cliente, true)}>Reactivar cuenta</Boton>}
              <Boton variante="primario" onClick={alCerrar}>Listo</Boton>
            </div>
          )}
        </>}
      </div>
    </Dialogo>
  )
}
