/**
 * Implementación HTTP del servicio de autenticación
 * Adaptador de infraestructura (Hexagonal Architecture)
 */

import type { IAutenticacionService } from '../dominio/puertos/IAutenticacionService'
import type { LoginTs } from '../dominio/LoginTs'
import type { RegistroTs, ResultadoRegistroTs } from '../dominio/RegistroTs'
import type { AccesoTs } from '../dominio/AccesoTs'
import type { HttpClient } from '@infraestructura/http/HttpClient'
import type { AccesoDTO } from '../aplicacion/dto/AccesoDTO'
import type { RegistroPendienteDTO } from '../aplicacion/dto/RegistroDTO'
import type { ConfirmacionCuentaDTO } from '../aplicacion/dto/ConfirmacionCuentaDTO'
import type { ConfirmacionCuentaTs } from '../dominio/ConfirmacionCuentaTs'
import { AccesoMapper } from '../aplicacion/mappers/AccesoMapper'
import { LoginMapper } from '../aplicacion/mappers/LoginMapper'
import { RegistroMapper } from '../aplicacion/mappers/RegistroMapper'
import * as endpoints from '@infraestructura/http/endpoints'

export class AutenticacionHttpService implements IAutenticacionService {
  private readonly http: HttpClient

  constructor(http: HttpClient) {
    this.http = http
  }

  async login(credenciales: LoginTs): Promise<AccesoTs> {
    const dto = LoginMapper.aDTO(credenciales)
    const respuesta = await this.http.post<AccesoDTO>(endpoints.auth.login(), dto)
    return AccesoMapper.aTs(respuesta)
  }

  async registro(datos: RegistroTs): Promise<ResultadoRegistroTs> {
    const dto = RegistroMapper.aDTO(datos)
    const respuesta = await this.http.post<AccesoDTO | RegistroPendienteDTO>(endpoints.auth.registro(), dto)
    // 200 «verificacion_requerida»: Supabase envió el correo de confirmación y aún no hay sesión.
    if ('verificacion_requerida' in respuesta && respuesta.verificacion_requerida) {
      return { tipo: 'confirmar', correo: respuesta.email || datos.email.trim(), mensaje: respuesta.mensaje }
    }
    return { tipo: 'sesion', acceso: AccesoMapper.aTs(respuesta as AccesoDTO) }
  }

  async reenviarConfirmacion(correo: string): Promise<string> {
    const respuesta = await this.http.post<{ mensaje: string }>(endpoints.auth.reenviarConfirmacion(), { correo: correo.trim() })
    return respuesta.mensaje
  }

  async logout(): Promise<void> {
    await this.http.post(endpoints.auth.logout())
  }

  async recuperarContrasena(correo: string): Promise<string> {
    const respuesta = await this.http.post<{ mensaje: string }>(endpoints.auth.recuperarContrasena(), { correo: correo.trim() })
    return respuesta.mensaje
  }

  async confirmarCuenta(tokenHash: string, tipo: string): Promise<ConfirmacionCuentaTs> {
    const respuesta = await this.http.post<ConfirmacionCuentaDTO>(endpoints.auth.confirmar(), { tokenHash, tipo })
    return {
      tipo: respuesta.tipo,
      mensaje: respuesta.mensaje,
      acceso: respuesta.usuario ? AccesoMapper.aTs(respuesta.usuario) : null,
    }
  }

  async restablecerContrasena(nueva: string): Promise<void> {
    await this.http.post(endpoints.perfil.restablecerContrasena(), { nueva })
  }
}
