/**
 * /admin/configuracion · Datos generales de la tienda (solo ADMIN).
 * Cuentas bancarias para transferencias: la activa es la que ve el cliente en el checkout.
 */

import { useState } from 'react'
import { contenedor } from '@app/contenedor'
import { Boton, Dialogo, Icono, Insignia } from '@compartido/ui'
import { AvisosAdmin, PaginaAdmin, VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { CuentaBancariaTs } from '../../dominio/CuentaBancariaTs'
import { formatearClabe } from '../../dominio/ReglasCuentaBancaria'
import { useCuentasBancarias } from '../hooks/useCuentasBancarias'
import { DialogoCuentaBancaria } from './DialogoCuentaBancaria'
import estilos from './ConfiguracionVista.module.css'

type Edicion = { readonly cuenta: CuentaBancariaTs | null } | null

export default function ConfiguracionVista() {
  const vm = useCuentasBancarias(contenedor.modelosAdmin.cuentasBancarias)
  const [edicion, setEdicion] = useState<Edicion>(null)
  const [porBorrar, setPorBorrar] = useState<CuentaBancariaTs | null>(null)

  const abrir = (cuenta: CuentaBancariaTs | null) => {
    vm.limpiarAvisos()
    setEdicion({ cuenta })
  }

  return (
    <PaginaAdmin titulo="Configuración" descripcion="Datos generales de la tienda. Solo el administrador puede cambiarlos.">
      <AvisosAdmin error={edicion ? null : vm.error} mensaje={vm.mensaje} alCerrar={vm.limpiarAvisos} />

      <section className={estilos.bloque} aria-labelledby="cuentas-bancarias">
        <div className={admin.cabeceraBloque}>
          <div>
            <h2 id="cuentas-bancarias" className={admin.tituloBloque}>Cuentas para transferencias</h2>
            <p className={admin.ayudaBloque}>
              El cliente ve la cuenta activa al elegir pago por transferencia. Puedes registrar varias y cambiar cuál se muestra.
            </p>
          </div>
          <Boton variante="secundario" icono={<Icono nombre="plus" tamano={16} />} onClick={() => abrir(null)}>Agregar cuenta</Boton>
        </div>

        {!vm.cargando && vm.cuentas.length > 0 && !vm.hayActiva && (
          <p className={admin.errorCampo} role="status">
            Ninguna cuenta está activa: el pago por transferencia no aparece en el checkout.
          </p>
        )}

        {vm.cargando && vm.cuentas.length === 0 ? (
          <p className={admin.ayuda}>Cargando cuentas…</p>
        ) : vm.cuentas.length === 0 ? (
          <VacioAdmin icono="bank" titulo="Sin cuentas"
            accion={<Boton variante="secundario" onClick={() => abrir(null)}>Agregar la primera</Boton>}>
            Registra la cuenta donde recibes las transferencias para que el cliente pueda pagar así.
          </VacioAdmin>
        ) : (
          <div className={admin.tablaContenedor}>
            <table className={admin.tabla}>
              <caption className={admin.soloLectores}>{vm.cuentas.length} cuentas bancarias</caption>
              <thead>
                <tr><th>Banco y titular</th><th>CLABE</th><th>Cuenta</th><th>Estado</th><th><span className={admin.soloLectores}>Acciones</span></th></tr>
              </thead>
              <tbody>
                {vm.cuentas.map((cuenta) => (
                  <tr key={cuenta.id} className={cuenta.activa ? '' : admin.inactiva}>
                    <td>
                      <div className={admin.celdaPrincipal}>
                        <strong>{cuenta.banco}</strong>
                        <small>{cuenta.titular}</small>
                      </div>
                    </td>
                    <td className={admin.numero}>{formatearClabe(cuenta.clabe)}</td>
                    <td className={admin.numero}>{cuenta.numeroCuenta}</td>
                    <td>{cuenta.activa ? <Insignia tono="exito">Activa</Insignia> : <Insignia tono="neutro">Inactiva</Insignia>}</td>
                    <td>
                      <div className={admin.celdaAcciones}>
                        {!cuenta.activa && (
                          <Boton variante="fantasma" icono={<Icono nombre="check-circle" tamano={16} />} disabled={vm.guardando}
                            aria-label={`Activar la cuenta de ${cuenta.banco}`} onClick={() => void vm.activar(cuenta)}>
                            Activar
                          </Boton>
                        )}
                        <Boton variante="fantasma" icono={<Icono nombre="pencil" tamano={16} />}
                          aria-label={`Editar la cuenta de ${cuenta.banco}`} onClick={() => abrir(cuenta)}>
                          Editar
                        </Boton>
                        <Boton variante="fantasma" icono={<Icono nombre="trash" tamano={16} />} disabled={vm.guardando}
                          aria-label={`Eliminar la cuenta de ${cuenta.banco}`}
                          onClick={() => { vm.limpiarAvisos(); setPorBorrar(cuenta) }}>
                          Eliminar
                        </Boton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={estilos.bloque} aria-labelledby="costos-envio">
        <div>
          <h2 id="costos-envio" className={admin.tituloBloque}>Costos de envío <Insignia tono="neutro">Pronto</Insignia></h2>
          <p className={admin.ayudaBloque}>Aquí podrás definir cuánto cobrar por envío.</p>
        </div>
      </section>

      {edicion && (
        <DialogoCuentaBancaria cuenta={edicion.cuenta} hayActiva={vm.hayActiva} guardando={vm.guardando} error={vm.error}
          validar={vm.validar} alGuardar={(borrador) => vm.guardar(edicion.cuenta?.id ?? null, borrador)}
          alCerrar={() => setEdicion(null)} />
      )}

      <Dialogo abierto={porBorrar !== null} alCerrar={() => setPorBorrar(null)} titulo="¿Eliminar la cuenta?" icono="trash" tonoIcono="peligro">
        <p className={admin.ayuda}>
          Se borra la cuenta de {porBorrar?.banco} con CLABE {porBorrar ? formatearClabe(porBorrar.clabe) : ''}.
          {porBorrar?.activa && ' Es la cuenta activa: mientras no actives otra, el cliente no podrá pagar por transferencia.'}
        </p>
        <div className={admin.botonesFormulario}>
          <Boton variante="fantasma" onClick={() => setPorBorrar(null)}>Cancelar</Boton>
          <Boton variante="peligroSolido" cargando={vm.guardando}
            onClick={() => { if (porBorrar) void vm.eliminar(porBorrar).then(() => setPorBorrar(null)) }}>
            Eliminar
          </Boton>
        </div>
      </Dialogo>
    </PaginaAdmin>
  )
}
