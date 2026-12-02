/**
 * Modelo de «Marcas» del panel (patrón Observable; la vista se suscribe con useSyncExternalStore).
 * Valida el formulario con las reglas del dominio antes de llamar al backend y mantiene la lista al día.
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { IMarcasAdminService } from '../dominio/puertos/IMarcasAdminService'
import { ESTADO_INICIAL_MARCAS, type BorradorMarcaTs, type EstadoMarcasAdminTs, type MarcaAdminTs } from '../dominio/MarcaAdminTs'
import { ordenarMarcas, sinErrores, validarMarca, type ErroresMarca } from '../dominio/ReglasMarca'

export class MarcasAdminModel extends ModeloObservable<EstadoMarcasAdminTs> {
  private readonly service: IMarcasAdminService

  constructor(service: IMarcasAdminService) {
    super(ESTADO_INICIAL_MARCAS)
    this.service = service
  }

  public async cargar(): Promise<void> {
    this.actualizar({ cargando: true, error: null })
    try {
      this.actualizar({ marcas: ordenarMarcas(await this.service.listar()), cargando: false })
    } catch (error) {
      this.actualizar({ cargando: false, error: aErrorTs(error).mensaje })
    }
  }

  public validar(borrador: BorradorMarcaTs, idActual: number | null): ErroresMarca {
    return validarMarca(borrador, this.obtenerEstado().marcas, idActual)
  }

  /** Alta (id null) o edición. Devuelve true si se guardó. */
  public async guardar(idActual: number | null, borrador: BorradorMarcaTs): Promise<boolean> {
    if (!sinErrores(this.validar(borrador, idActual))) return false
    return this.ejecutar(async () => {
      const guardada = idActual === null ? await this.service.crear(borrador) : await this.service.editar(idActual, borrador)
      this.reemplazar(guardada)
      return idActual === null ? `Marca «${guardada.nombre}» agregada.` : 'Cambios guardados.'
    })
  }

  /** Ocultar (false) o volver a mostrar (true) la marca y sus productos en la tienda. */
  public cambiarEstado(marca: MarcaAdminTs, activa: boolean): Promise<boolean> {
    return this.ejecutar(async () => {
      this.reemplazar(await this.service.editar(marca.id, { nombre: marca.nombre, activa, logo: null, quitarLogo: false }))
      return activa ? `«${marca.nombre}» vuelve a verse en la tienda.` : `«${marca.nombre}» y sus productos ya no se ven en la tienda.`
    })
  }

  public eliminar(marca: MarcaAdminTs): Promise<boolean> {
    return this.ejecutar(async () => {
      await this.service.eliminar(marca.id)
      this.actualizar({ marcas: this.obtenerEstado().marcas.filter((m) => m.id !== marca.id) })
      return `Marca «${marca.nombre}» eliminada.`
    })
  }

  /** Al cerrar la sesión no quedan datos del panel en memoria. */
  public reiniciar(): void {
    this.establecer(ESTADO_INICIAL_MARCAS)
  }

  public limpiarAvisos(): void {
    this.actualizar({ error: null, mensaje: null })
  }

  private reemplazar(marca: MarcaAdminTs): void {
    const otras = this.obtenerEstado().marcas.filter((m) => m.id !== marca.id)
    this.actualizar({ marcas: ordenarMarcas([...otras, marca]) })
  }

  private async ejecutar(accion: () => Promise<string>): Promise<boolean> {
    this.actualizar({ guardando: true, error: null, mensaje: null })
    try {
      const mensaje = await accion()
      this.actualizar({ guardando: false, mensaje })
      return true
    } catch (error) {
      this.actualizar({ guardando: false, error: aErrorTs(error).mensaje })
      return false
    }
  }
}
