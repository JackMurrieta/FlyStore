/**
 * Alta o edición de una cuenta bancaria: CLABE (propone el banco), banco, titular, número de cuenta
 * y si es la que ve el cliente al pagar.
 */

import { useState, type FormEvent } from 'react'
import { Aviso, Boton, Campo, Dialogo } from '@compartido/ui'
import admin from '@compartido/ui/admin/admin.module.css'
import type { BorradorCuentaBancariaTs, CuentaBancariaTs } from '../../dominio/CuentaBancariaTs'
import { CuentaBancariaMapper } from '../../aplicacion/mappers/CuentaBancariaMapper'
import {
  MAX_BANCO, MAX_TITULAR, bancoDeClabe, sinErrores, soloDigitos, type ErroresCuentaBancaria,
} from '../../dominio/ReglasCuentaBancaria'

export interface DialogoCuentaBancariaProps {
  /** null = cuenta nueva */
  readonly cuenta: CuentaBancariaTs | null
  /** Al crear: queda activa si todavía no hay otra. */
  readonly hayActiva: boolean
  readonly guardando: boolean
  readonly error: string | null
  readonly validar: (borrador: BorradorCuentaBancariaTs, idActual: number | null) => ErroresCuentaBancaria
  readonly alGuardar: (borrador: BorradorCuentaBancariaTs) => Promise<boolean>
  readonly alCerrar: () => void
}

export function DialogoCuentaBancaria({ cuenta, hayActiva, guardando, error, validar, alGuardar, alCerrar }: DialogoCuentaBancariaProps) {
  const [borrador, setBorrador] = useState<BorradorCuentaBancariaTs>(() => cuenta
    ? CuentaBancariaMapper.aBorrador(cuenta)
    : { banco: '', titular: '', numeroCuenta: '', clabe: '', activa: !hayActiva })
  // El banco se llena solo con la CLABE hasta que la persona lo escribe a mano.
  const [bancoManual, setBancoManual] = useState(() => Boolean(cuenta && cuenta.banco !== bancoDeClabe(cuenta.clabe)))
  const [errores, setErrores] = useState<ErroresCuentaBancaria>({})
  const bancoDetectado = bancoDeClabe(borrador.clabe)

  const cambiar = (cambios: Partial<BorradorCuentaBancariaTs>) => {
    const nuevo = { ...borrador, ...cambios }
    setBorrador(nuevo)
    if (!sinErrores(errores)) setErrores(validar(nuevo, cuenta?.id ?? null))
  }

  const cambiarClabe = (valor: string) => {
    const clabe = soloDigitos(valor).slice(0, 18)
    cambiar(bancoManual ? { clabe } : { clabe, banco: bancoDeClabe(clabe) ?? '' })
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = validar(borrador, cuenta?.id ?? null)
    setErrores(encontrados)
    if (!sinErrores(encontrados)) return
    if (await alGuardar(borrador)) alCerrar()
  }

  return (
    <Dialogo abierto alCerrar={alCerrar} titulo={cuenta ? 'Editar cuenta' : 'Nueva cuenta bancaria'} icono="bank" alineacion="izquierda">
      <form className={admin.formulario} onSubmit={(e) => void enviar(e)} noValidate>
        {error && <Aviso tono="error">{error}</Aviso>}
        <Campo etiqueta="CLABE interbancaria" value={borrador.clabe} inputMode="numeric" autoComplete="off" autoFocus
          maxLength={18} onChange={(e) => cambiarClabe(e.target.value)} error={errores.clabe}
          ayuda={`18 dígitos · ${borrador.clabe.length}/18${bancoDetectado ? ` · ${bancoDetectado}` : ''}`}
          placeholder="012180001234567899" />
        <div className={admin.dosColumnas}>
          <Campo etiqueta="Banco" value={borrador.banco} maxLength={MAX_BANCO} error={errores.banco}
            onChange={(e) => { setBancoManual(true); cambiar({ banco: e.target.value }) }}
            ayuda={bancoManual ? undefined : 'Se llena con la CLABE'} placeholder="Ej. BBVA" />
          <Campo etiqueta="Número de cuenta" value={borrador.numeroCuenta} inputMode="numeric" autoComplete="off"
            maxLength={11} onChange={(e) => cambiar({ numeroCuenta: soloDigitos(e.target.value) })}
            error={errores.numeroCuenta} placeholder="10 u 11 dígitos" />
        </div>
        <Campo etiqueta="Titular" value={borrador.titular} maxLength={MAX_TITULAR} autoComplete="off"
          onChange={(e) => cambiar({ titular: e.target.value })} error={errores.titular}
          placeholder="Como aparece en el estado de cuenta" />
        <label className={admin.interruptor}>
          <input type="checkbox" checked={borrador.activa} disabled={cuenta?.activa}
            onChange={(e) => cambiar({ activa: e.target.checked })} />
          Mostrarla al cliente al pagar por transferencia
        </label>
        <p className={admin.ayuda}>
          {cuenta?.activa
            ? 'Es la cuenta activa. Para cambiarla, activa otra desde la lista.'
            : borrador.activa && hayActiva
              ? 'La cuenta activa actual dejará de mostrarse.'
              : 'Solo una cuenta se muestra a la vez.'}
        </p>
        <div className={admin.botonesFormulario}>
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={guardando}>Cancelar</Boton>
          <Boton type="submit" variante="primario" cargando={guardando}>{cuenta ? 'Guardar cambios' : 'Guardar cuenta'}</Boton>
        </div>
      </form>
    </Dialogo>
  )
}
