import type { BorradorMarcaTs, MarcaAdminTs } from '../../dominio/MarcaAdminTs'
import { limpiarNombre } from '../../dominio/ReglasMarca'
import type { GuardarMarcaPeticionDTO, MarcaAdminDTO } from '../dto/MarcaAdminDTO'

export const MarcaAdminMapper = {
  aMarcaTs(dto: MarcaAdminDTO): MarcaAdminTs {
    return { id: dto.id, nombre: dto.nombre, logoUrl: dto.logo_url ?? null, activa: dto.activo !== false, productos: dto.productos ?? 0 }
  },

  aPeticion(borrador: BorradorMarcaTs): GuardarMarcaPeticionDTO {
    return { nombre: limpiarNombre(borrador.nombre), activo: borrador.activa, quitar_logo: !borrador.logo && borrador.quitarLogo }
  },
} as const
