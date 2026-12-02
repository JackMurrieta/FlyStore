/**
 * Aviso entre pestañas: al confirmar el correo, el enlace se abre en otra pestaña (desde Gmail,
 * Outlook…). Esa pestaña avisa aquí y la pestaña donde la persona se registró continúa sola con la
 * sesión ya abierta (las cookies las comparten ambas pestañas del mismo navegador).
 */

/* eslint-disable no-restricted-globals -- solo una marca de tiempo entre pestañas, nunca un token */
const CLAVE = 'fly:cuenta-confirmada'
const CANAL = 'fly-cuenta'

/** Lo llama la pestaña que abrió el enlace del correo cuando la cuenta quedó confirmada. */
export function avisarCuentaConfirmada(): void {
  try {
    localStorage.setItem(CLAVE, String(Date.now()))
  } catch {
    /* sin almacenamiento: queda el aviso por BroadcastChannel */
  }
  try {
    const canal = new BroadcastChannel(CANAL)
    canal.postMessage('confirmada')
    canal.close()
  } catch {
    /* navegador sin BroadcastChannel */
  }
}

/** Escucha el aviso en las demás pestañas. Devuelve la función para dejar de escuchar. */
export function escucharCuentaConfirmada(alConfirmar: () => void): () => void {
  const porAlmacenamiento = (evento: StorageEvent) => {
    if (evento.key === CLAVE && evento.newValue) alConfirmar()
  }
  window.addEventListener('storage', porAlmacenamiento)
  let canal: BroadcastChannel | null = null
  try {
    canal = new BroadcastChannel(CANAL)
    canal.onmessage = (mensaje) => { if (mensaje.data === 'confirmada') alConfirmar() }
  } catch {
    canal = null
  }
  return () => {
    window.removeEventListener('storage', porAlmacenamiento)
    canal?.close()
  }
}
