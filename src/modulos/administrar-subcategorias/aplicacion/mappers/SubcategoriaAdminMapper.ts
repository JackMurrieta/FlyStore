import type { BorradorSubcategoriaTs, LineaSubcategoriasTs, SubcategoriaAdminTs } from '../../dominio/SubcategoriaAdminTs'
import { limpiarNombre } from '../../dominio/ReglasSubcategoria'
import type { CategoriaSubcategoriasDTO, GuardarSubcategoriaPeticionDTO, SubcategoriaAdminDTO } from '../dto/SubcategoriaAdminDTO'

export const SubcategoriaAdminMapper = {
  aSubcategoriaTs(dto: SubcategoriaAdminDTO): SubcategoriaAdminTs {
    return {
      id: dto.id, nombre: dto.nombre, descripcion: dto.descripcion || null,
      idCategoria: dto.id_categoria, categoria: dto.categoria, productos: dto.productos ?? 0,
    }
  },

  aLineaTs(dto: CategoriaSubcategoriasDTO): LineaSubcategoriasTs {
    return { id: dto.id, nombre: dto.nombre, subcategorias: (dto.subcategorias ?? []).map(SubcategoriaAdminMapper.aSubcategoriaTs) }
  },

  aPeticion(borrador: BorradorSubcategoriaTs): GuardarSubcategoriaPeticionDTO {
    const descripcion = borrador.descripcion.trim()
    return { nombre: limpiarNombre(borrador.nombre), descripcion: descripcion || null, id_categoria: borrador.idCategoria }
  },
} as const
