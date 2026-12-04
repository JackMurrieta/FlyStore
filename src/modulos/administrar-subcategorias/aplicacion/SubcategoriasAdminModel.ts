/**
 * Modelo de «Subcategorías» del panel (patrón Observable; la vista se suscribe con useSyncExternalStore).
 * Valida el formulario con las reglas del dominio antes de llamar al backend y mantiene las líneas al día.
 */

import { ModeloObservable } from '@compartido/modelo/ModeloObservable'
import { aErrorTs } from '@compartido/modelo/errores'
import type { ISubcategoriasAdminService } from '../dominio/puertos/ISubcategoriasAdminService'
import {
  ESTADO_INICIAL_SUBCATEGORIAS, type BorradorSubcategoriaTs, type EstadoSubcategoriasAdminTs, type SubcategoriaAdminTs,
} from '../dominio/SubcategoriaAdminTs'
import { colocarSubcategoria, sinErrores, validarSubcategoria, type ErroresSubcategoria } from '../dominio/ReglasSubcategoria'

export class SubcategoriasAdminModel extends ModeloObservable<EstadoSubcategoriasAdminTs> {
  private readonly service: ISubcategoriasAdminService

  constructor(service: ISubcategoriasAdminService) {
    super(ESTADO_INICIAL_SUBCATEGORIAS)
    this.service = service
  }

  public async cargar(): Promise<void> {
    this.actualizar({ cargando: true, error: null })
    try {
      this.actualizar({ lineas: await this.service.listar(), cargando: false })
    } catch (error) {
      this.actualizar({ cargando: false, error: aErrorTs(error).mensaje })
    }
  }

  public validar(borrador: BorradorSubcategoriaTs, actual: SubcategoriaAdminTs | null): ErroresSubcategoria {
    return validarSubcategoria(borrador, this.obtenerEstado().lineas, actual)
  }

  /** Alta (actual null) o edición. Devuelve true si se guardó. */
  public async guardar(actual: SubcategoriaAdminTs | null, borrador: BorradorSubcategoriaTs): Promise<boolean> {
    if (!sinErrores(this.validar(borrador, actual))) return false
    return this.ejecutar(async () => {
      const guardada = actual === null ? await this.service.crear(borrador) : await this.service.editar(actual.id, borrador)
      this.actualizar({ lineas: colocarSubcategoria(this.obtenerEstado().lineas, guardada) })
      return actual === null ? `Subcategoría «${guardada.nombre}» agregada a ${guardada.categoria}.` : 'Cambios guardados.'
    })
  }

  public eliminar(subcategoria: SubcategoriaAdminTs): Promise<boolean> {
    return this.ejecutar(async () => {
      await this.service.eliminar(subcategoria.id)
      this.actualizar({
        lineas: this.obtenerEstado().lineas.map((l) => ({ ...l, subcategorias: l.subcategorias.filter((s) => s.id !== subcategoria.id) })),
      })
      return `Subcategoría «${subcategoria.nombre}» eliminada.`
    })
  }

  /** Al cerrar la sesión no quedan datos del panel en memoria. */
  public reiniciar(): void {
    this.establecer(ESTADO_INICIAL_SUBCATEGORIAS)
  }

  public limpiarAvisos(): void {
    this.actualizar({ error: null, mensaje: null })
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
