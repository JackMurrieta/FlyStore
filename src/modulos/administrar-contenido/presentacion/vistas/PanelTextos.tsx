/**
 * Textos del inicio y datos de contacto del pie de página. Solo se envían los que cambian.
 */

import { useState, type FormEvent } from 'react'
import { Boton, Campo } from '@compartido/ui'
import admin from '@compartido/ui/admin/admin.module.css'
import type { ContenidoAdminModel } from '../../aplicacion/ContenidoAdminModel'
import type { ClaveTextoTs, TextosSitioTs } from '../../dominio/ContenidoAdminTs'
import { REGLAS_TEXTO, sinErrores, textosCambiados, type ErroresTextos } from '../../dominio/ReglasContenido'
import estilos from './contenido.module.css'

const GRUPOS: readonly { readonly titulo: string; readonly claves: readonly ClaveTextoTs[] }[] = [
  { titulo: 'Inicio', claves: ['inicio.lineas.titulo', 'inicio.lineas.subtitulo'] },
  { titulo: 'Pie de página y contacto', claves: ['tienda.descripcion', 'contacto.correo', 'contacto.whatsapp', 'contacto.ciudad'] },
]

export interface PanelTextosProps {
  readonly model: ContenidoAdminModel
  readonly textos: TextosSitioTs
  readonly guardando: boolean
}

export function PanelTextos({ model, textos, guardando }: PanelTextosProps) {
  const [borrador, setBorrador] = useState<TextosSitioTs>(textos)
  const [errores, setErrores] = useState<ErroresTextos>({})
  const pendientes = Object.keys(textosCambiados(textos, borrador)).length

  const cambiar = (clave: ClaveTextoTs, valor: string) => {
    const nuevo = { ...borrador, [clave]: valor }
    setBorrador(nuevo)
    if (!sinErrores(errores)) setErrores(model.validarTextos(nuevo))
  }

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    const encontrados = model.validarTextos(borrador)
    setErrores(encontrados)
    if (sinErrores(encontrados)) void model.guardarTextos(borrador)
  }

  return (
    <form className={estilos.textos} onSubmit={enviar} noValidate>
      <div>
        <h2 className={admin.tituloBloque}>Textos y contacto</h2>
        <p className={admin.ayudaBloque}>Lo que escribas aquí se ve en la tienda en cuanto guardes. Un campo vacío se oculta.</p>
      </div>
      {GRUPOS.map((grupo) => (
        <fieldset key={grupo.titulo} className={estilos.grupoTextos}>
          <legend>{grupo.titulo}</legend>
          {grupo.claves.map((clave) => {
            const regla = REGLAS_TEXTO[clave]
            return regla.tipo === 'area' ? (
              <div key={clave} className={admin.campo}>
                <label htmlFor={clave}>{regla.etiqueta}</label>
                <textarea id={clave} className={admin.control} rows={2} maxLength={regla.maximo} value={borrador[clave]}
                  onChange={(e) => cambiar(clave, e.target.value)} aria-invalid={Boolean(errores[clave])} />
                <span className={admin.contador}>{borrador[clave].length}/{regla.maximo}</span>
                {errores[clave] ? <p className={admin.errorCampo}>{errores[clave]}</p> : <p className={admin.ayuda}>{regla.ayuda}</p>}
              </div>
            ) : (
              <Campo key={clave} etiqueta={regla.etiqueta} value={borrador[clave]} maxLength={regla.maximo}
                type={regla.tipo === 'correo' ? 'email' : regla.tipo === 'whatsapp' ? 'tel' : 'text'}
                inputMode={regla.tipo === 'whatsapp' ? 'tel' : undefined}
                onChange={(e) => cambiar(clave, e.target.value)} error={errores[clave]} ayuda={regla.ayuda} />
            )
          })}
        </fieldset>
      ))}
      <div className={admin.botonesFormulario} style={{ justifyContent: 'flex-start' }}>
        <Boton type="submit" variante="primario" cargando={guardando} disabled={pendientes === 0}>
          {pendientes === 0 ? 'Sin cambios' : `Guardar ${pendientes} ${pendientes === 1 ? 'cambio' : 'cambios'}`}
        </Boton>
        {pendientes > 0 && (
          <Boton type="button" variante="fantasma" onClick={() => { setBorrador(textos); setErrores({}) }} disabled={guardando}>
            Descartar
          </Boton>
        )}
      </div>
    </form>
  )
}
