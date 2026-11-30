/**
 * DTO para petición de registro
 */

/**
 * Tipos de cliente disponibles según el backend
 */
export type TipoCliente = 'BASE' | 'MAYOREO' | 'DISTRIBUIDOR' | 'EMPRENDEDOR' | 'SOCIO_COMERCIAL'

export interface RegistroDTO {
  readonly email: string
  readonly password: string
  readonly nombre: string
  readonly apellidos: string
  readonly telefono: string
  /** El backend (RegisterRequest) lee «tipo_cliente»; con otro nombre lo ignora y registra BASE. */
  readonly tipo_cliente: TipoCliente
}
