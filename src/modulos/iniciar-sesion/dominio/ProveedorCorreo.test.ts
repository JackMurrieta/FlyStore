import { describe, expect, it } from 'vitest'
import { proveedorDeCorreo } from './ProveedorCorreo'

describe('Botón para abrir el correo', () => {
  it('elige el proveedor por el dominio y no muestra botón para dominios propios', () => {
    expect(proveedorDeCorreo('Ana@Gmail.com')?.nombre).toBe('Gmail')
    expect(proveedorDeCorreo('luis@hotmail.com')?.nombre).toBe('Outlook')
    expect(proveedorDeCorreo('luis@outlook.es')?.nombre).toBe('Outlook')
    expect(proveedorDeCorreo('mar@yahoo.com.mx')?.nombre).toBe('Yahoo Mail')
    expect(proveedorDeCorreo('sofi@icloud.com')?.nombre).toBe('iCloud Mail')
    expect(proveedorDeCorreo('ventas@flystore.mx')).toBeNull()
  })
})
