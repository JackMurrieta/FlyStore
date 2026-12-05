/* eslint-disable no-restricted-globals -- se guardan el id del combo y la cantidad, nunca un token */
import type { ComboPendienteTs } from '../dominio/ComboTiendaTs'
import type { IComboPendiente } from '../dominio/puertos/IComboPendiente'

const CLAVE = 'fly.agregarComboPendiente'
/** Un día: alcanza para confirmar el correo de una cuenta nueva y volver. */
const VIGENCIA_MS = 24 * 60 * 60 * 1000

/**
 * Guarda el combo pendiente en localStorage (sobrevive a la pestaña del correo de confirmación).
 * Solo id y cantidad. Si el navegador no deja guardar, no pasa nada.
 */
export class ComboPendienteStorage implements IComboPendiente {
  private readonly ahora: () => number

  constructor(ahora: () => number = () => Date.now()) {
    this.ahora = ahora
  }

  guardar(pendiente: ComboPendienteTs): void {
    try {
      localStorage.setItem(CLAVE, JSON.stringify({ ...pendiente, guardado: this.ahora() }))
    } catch {
      /* almacenamiento no disponible: la persona vuelve a tocar «Agregar» */
    }
  }

  obtener(): ComboPendienteTs | null {
    try {
      const texto = localStorage.getItem(CLAVE)
      if (!texto) return null
      const valor = JSON.parse(texto) as Partial<ComboPendienteTs & { guardado: number }>
      const valido = Number.isInteger(valor.idCombo) && Number.isInteger(valor.cantidad) && (valor.cantidad ?? 0) > 0
        && typeof valor.guardado === 'number' && this.ahora() - valor.guardado < VIGENCIA_MS
      if (!valido) {
        this.limpiar()
        return null
      }
      return { idCombo: valor.idCombo!, cantidad: valor.cantidad! }
    } catch {
      return null
    }
  }

  limpiar(): void {
    try {
      localStorage.removeItem(CLAVE)
    } catch {
      /* nada que limpiar */
    }
  }
}
