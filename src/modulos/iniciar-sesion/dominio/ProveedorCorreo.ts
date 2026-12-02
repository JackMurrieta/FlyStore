/**
 * Para «Revisa tu correo»: según el dominio del correo, el botón abre la bandeja del proveedor.
 * Si el dominio no es de un proveedor conocido (correo de empresa, por ejemplo) no hay botón.
 */

export interface ProveedorCorreo {
  readonly nombre: string
  readonly url: string
}

const PROVEEDORES: readonly { readonly dominio: RegExp; readonly proveedor: ProveedorCorreo }[] = [
  { dominio: /^(gmail|googlemail)\.com$/, proveedor: { nombre: 'Gmail', url: 'https://mail.google.com/mail/u/0/#inbox' } },
  { dominio: /^(hotmail|outlook|live|msn)\.[a-z.]+$/, proveedor: { nombre: 'Outlook', url: 'https://outlook.live.com/mail/0/inbox' } },
  { dominio: /^(yahoo|ymail|rocketmail)\.[a-z.]+$/, proveedor: { nombre: 'Yahoo Mail', url: 'https://mail.yahoo.com/' } },
  { dominio: /^(icloud|me|mac)\.com$/, proveedor: { nombre: 'iCloud Mail', url: 'https://www.icloud.com/mail' } },
  { dominio: /^(proton\.me|protonmail\.com|pm\.me)$/, proveedor: { nombre: 'Proton Mail', url: 'https://mail.proton.me/u/0/inbox' } },
]

export function proveedorDeCorreo(correo: string): ProveedorCorreo | null {
  const dominio = correo.trim().toLowerCase().split('@')[1] ?? ''
  return PROVEEDORES.find((p) => p.dominio.test(dominio))?.proveedor ?? null
}
