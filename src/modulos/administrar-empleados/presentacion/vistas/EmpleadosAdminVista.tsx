/**
 * /admin/empleados · Cuentas del personal (solo el administrador): invitar, dar de baja y
 * reactivar. Muestra si la invitación sigue pendiente y el último acceso.
 */

import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { contenedor } from '@app/contenedor'
import { useSesion } from '@compartido/sesion'
import { Boton, Dialogo, Icono, Insignia } from '@compartido/ui'
import { AvisosAdmin, PaginaAdmin, VacioAdmin } from '@compartido/ui/admin'
import admin from '@compartido/ui/admin/admin.module.css'
import type { EmpleadoAdminTs } from '../../dominio/EmpleadoAdminTs'
import { useEmpleadosAdmin } from '../hooks/useEmpleadosAdmin'
import { DialogoInvitarEmpleado } from './DialogoInvitarEmpleado'

const FECHA = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })
const FECHA_HORA = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

function dia(fecha: string | null): string {
  if (!fecha) return '—'
  const [a, m, d] = fecha.split('-').map(Number)
  return a && m && d ? FECHA.format(new Date(a, m - 1, d)) : fecha
}

export default function EmpleadosAdminVista() {
  const { usuario } = useSesion()
  if (usuario?.rol !== 'ADMIN') return <Navigate to="/admin" replace />
  return <ListaEmpleados />
}

function ListaEmpleados() {
  const vm = useEmpleadosAdmin(contenedor.modelosAdmin.empleados)
  const [invitando, setInvitando] = useState(false)
  const [porDarDeBaja, setPorDarDeBaja] = useState<EmpleadoAdminTs | null>(null)

  const abrirInvitacion = () => {
    vm.limpiarAvisos()
    setInvitando(true)
  }

  return (
    <PaginaAdmin titulo="Empleados"
      descripcion="Personal con acceso al panel. Los administradores no aparecen aquí."
      acciones={<Boton variante="primario" icono={<Icono nombre="user-plus" tamano={18} />} onClick={abrirInvitacion}>Invitar empleado</Boton>}>

      <AvisosAdmin error={invitando ? null : vm.error} mensaje={vm.mensaje} alCerrar={vm.limpiarAvisos} />

      {vm.cargando && vm.empleados.length === 0 ? (
        <p className={admin.ayuda}>Cargando empleados…</p>
      ) : vm.empleados.length === 0 ? (
        <VacioAdmin icono="briefcase" titulo="Aún no hay empleados"
          accion={<Boton variante="secundario" onClick={abrirInvitacion}>Invitar al primero</Boton>}>
          Invita a quien te ayuda en la tienda para que atienda pedidos y catálogo con su propia cuenta.
        </VacioAdmin>
      ) : (
        <div className={admin.tablaContenedor}>
          <table className={admin.tabla}>
            <thead>
              <tr><th>Empleado</th><th>Teléfono</th><th>Alta</th><th>Último acceso</th><th>Cuenta</th>
                <th><span className={admin.soloLectores}>Acciones</span></th></tr>
            </thead>
            <tbody>
              {vm.empleados.map((empleado) => (
                <tr key={empleado.id} className={empleado.activo ? '' : admin.inactiva}>
                  <td>
                    <span className={admin.celdaPrincipal}>
                      <strong>{empleado.nombreCompleto}</strong>
                      <small>{empleado.correo}</small>
                    </span>
                  </td>
                  <td className={admin.numero}>{empleado.telefono ?? '—'}</td>
                  <td className={admin.numero}>{dia(empleado.fechaContratacion)}</td>
                  <td className={admin.numero}>{empleado.ultimoAcceso ? FECHA_HORA.format(empleado.ultimoAcceso) : 'Nunca'}</td>
                  <td>
                    {!empleado.activo ? <Insignia tono="error">Dado de baja</Insignia>
                      : empleado.invitacionPendiente ? <Insignia tono="advertencia">Invitación pendiente</Insignia>
                        : <Insignia tono="exito">Activo</Insignia>}
                  </td>
                  <td>
                    <div className={admin.celdaAcciones}>
                      {empleado.activo
                        ? <Boton variante="fantasma" icono={<Icono nombre="ban" tamano={16} />} disabled={vm.guardando}
                            onClick={() => { vm.limpiarAvisos(); setPorDarDeBaja(empleado) }}>Dar de baja</Boton>
                        : <Boton variante="fantasma" icono={<Icono nombre="check" tamano={16} />} disabled={vm.guardando}
                            onClick={() => void vm.cambiarEstado(empleado, true)}>Reactivar</Boton>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {invitando && (
        <DialogoInvitarEmpleado guardando={vm.guardando} error={vm.error} validar={vm.validar}
          alInvitar={vm.invitar} alCerrar={() => setInvitando(false)} />
      )}

      <Dialogo abierto={porDarDeBaja !== null} alCerrar={() => setPorDarDeBaja(null)} titulo="¿Dar de baja?" icono="ban" tonoIcono="peligro">
        <p className={admin.ayuda}>
          {porDarDeBaja?.nombreCompleto} ya no podrá iniciar sesión ni entrar al panel. Su historial se conserva y puedes reactivarlo después.
        </p>
        <div className={admin.botonesFormulario}>
          <Boton variante="fantasma" onClick={() => setPorDarDeBaja(null)}>Cancelar</Boton>
          <Boton variante="peligroSolido" cargando={vm.guardando}
            onClick={() => { if (porDarDeBaja) void vm.cambiarEstado(porDarDeBaja, false).then(() => setPorDarDeBaja(null)) }}>
            Dar de baja
          </Boton>
        </div>
      </Dialogo>
    </PaginaAdmin>
  )
}
