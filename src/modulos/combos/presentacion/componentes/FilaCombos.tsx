/**
 * Fila «Combos» del inicio: hasta 4 combos a la venta y «Ver todos». No aparece si no hay combos
 * o si el backend no respondió (el inicio sigue igual).
 */

import { Link } from 'react-router-dom'
import { Icono, Texto } from '@compartido/ui'
import type { CombosTiendaModel } from '../../aplicacion/CombosTiendaModel'
import { useCombos } from '../hooks/useCombos'
import { rutasCombos } from '../rutasCombos'
import { TarjetaCombo } from './TarjetaCombo'
import estilos from './combos.module.css'

const MAX_INICIO = 4

/** {@code claseSeccion}: contenedor de sección del inicio; solo se pinta si hay combos. */
export function FilaCombos({ modelo, claseSeccion }: { readonly modelo: CombosTiendaModel; readonly claseSeccion?: string }) {
  const { combos } = useCombos(modelo)
  if (combos.length === 0) return null
  return (
    <div data-fly-section className={claseSeccion}>
      <section className={estilos.fila} aria-labelledby="fila-combos">
        <div data-fly-editorial className={estilos.cabeceraFila}>
          <div>
            <Texto variante="h2" como="h2" id="fila-combos">Combos</Texto>
            <Texto variante="cuerpo" tono="secundario">Productos que combinan, juntos a mejor precio</Texto>
          </div>
          <Link to={rutasCombos.lista()} className={estilos.verTodos}>
            Ver todos <Icono nombre="arrow-right" tamano={16} />
          </Link>
        </div>
        <div className={estilos.rejilla}>
          {combos.slice(0, MAX_INICIO).map((combo, indice) => <TarjetaCombo key={combo.id} combo={combo} indice={indice} />)}
        </div>
      </section>
    </div>
  )
}
