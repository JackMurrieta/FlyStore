/**
 * Alta de un empleado por invitación: nombre, correo y teléfono. El correo no puede tener ya
 * una cuenta en FlyStore (de cliente, empleado o administrador).
 */

import { useState, type FormEvent } from 'react'
import { Aviso, Boton, Campo, Dialogo } from '@compartido/ui'
import admin from '@compartido/ui/admin/admin.module.css'
import { INVITACION_VACIA, type InvitacionEmpleadoTs } from '../../dominio/EmpleadoAdminTs'
import { sinErrores, type ErroresInvitacion } from '../../dominio/ReglasEmpleado'

export interface DialogoInvitarEmpleadoProps {
  readonly guardando: boolean
  readonly error: string | null
  readonly validar: (invitacion: InvitacionEmpleadoTs) => ErroresInvitacion
  readonly alInvitar: (invitacion: InvitacionEmpleadoTs) => Promise<boolean>
  readonly alCerrar: () => void
}

export function DialogoInvitarEmpleado({ guardando, error, validar, alInvitar, alCerrar }: DialogoInvitarEmpleadoProps) {
  const [invitacion, setInvitacion] = useState<InvitacionEmpleadoTs>(INVITACION_VACIA)
  const [errores, setErrores] = useState<ErroresInvitacion>({})

  const cambiar = (cambios: Partial<InvitacionEmpleadoTs>) => {
    const nueva = { ...invitacion, ...cambios }
    setInvitacion(nueva)
    if (!sinErrores(errores)) setErrores(validar(nueva))
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = validar(invitacion)
    setErrores(encontrados)
    if (!sinErrores(encontrados)) return
    if (await alInvitar(invitacion)) alCerrar()
  }

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo="Invitar empleado" icono="user-plus" alineacion="izquierda">
      <form className={admin.formulario} onSubmit={(e) => void enviar(e)} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        <p className={admin.ayuda}>
          Le llegará un correo con un enlace para crear su contraseña. Con esa cuenta entra al panel como empleado:
          pedidos, catálogo, marcas, códigos, clientes y contenido del sitio.
        </p>
        <div className={admin.dosColumnas}>
          <Campo etiqueta="Nombre" value={invitacion.nombre} autoFocus maxLength={80}
            onChange={(e) => cambiar({ nombre: e.target.value })} error={errores.nombre} autoComplete="off" />
          <Campo etiqueta="Apellidos" value={invitacion.apellidos} maxLength={120}
            onChange={(e) => cambiar({ apellidos: e.target.value })} error={errores.apellidos} autoComplete="off" />
        </div>
        <Campo etiqueta="Correo" type="email" value={invitacion.correo} maxLength={120}
          onChange={(e) => cambiar({ correo: e.target.value })} error={errores.correo} autoComplete="off"
          ayuda="Debe ser un correo que no tenga cuenta en FlyStore" />
        <Campo etiqueta="Teléfono (opcional)" type="tel" value={invitacion.telefono} maxLength={20}
          onChange={(e) => cambiar({ telefono: e.target.value })} error={errores.telefono} autoComplete="off" />
        <div className={admin.botonesFormulario}>
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={guardando}>Cancelar</Boton>
          <Boton type="submit" variante="primario" cargando={guardando}>Enviar invitación</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
