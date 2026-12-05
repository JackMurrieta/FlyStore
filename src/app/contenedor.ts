/**
 * Contenedor de dependencias (Inyección manual)
 * Raíz de composición - GRASP Creator
 *
 * Crea todas las instancias de servicios y modelos UNA SOLA VEZ
 * y los conecta entre sí
 */

import { CatalogoService } from '@modulos/administrar-catalogo/infraestructura/CatalogoService'
import { ProductoService } from '@modulos/administrar-catalogo/infraestructura/ProductoService'
import { BajaProductoModel } from '@modulos/administrar-catalogo/aplicacion/BajaProductoModel'
import { ProductoModel } from '@modulos/administrar-catalogo/aplicacion/ProductoModel'
import { CatalogoModel } from '@modulos/administrar-catalogo/aplicacion/CatalogoModel'
import type { ISesion } from '@compartido/sesion'
import { httpClient } from '@infraestructura/http/HttpClient'
import { AutenticacionHttpService } from '@modulos/iniciar-sesion/infraestructura/AutenticacionHttpService'
import { UsuarioHttpService } from '@modulos/iniciar-sesion/infraestructura/UsuarioHttpService'
import { SesionModel } from '@modulos/iniciar-sesion/aplicacion/SesionModel'
import { GestionarVentaHttpGateway } from '@modulos/gestionar-venta/infraestructura/GestionarVentaHttpGateway'
import { crearModelosVenta, reiniciarModelosVenta, type ModelosVenta } from '@modulos/gestionar-venta/aplicacion/ModelosVenta'
import { PerfilHttpGateway } from '@modulos/editar-perfil/infraestructura/PerfilHttpGateway'
import { crearModelosPerfil, reiniciarModelosPerfil, type ModelosPerfil } from '@modulos/editar-perfil/aplicacion/ModelosPerfil'
import { PedidosAdminHttpService } from '@modulos/administrar-pedidos/infraestructura/PedidosAdminHttpService'
import { PedidosAdminModel } from '@modulos/administrar-pedidos/aplicacion/PedidosAdminModel'
import { ResumenTiendaModel } from '@modulos/administrar-tienda/aplicacion/ResumenTiendaModel'
import { ResumenTiendaHttpGateway } from '@modulos/administrar-tienda/infraestructura/ResumenTiendaHttpGateway'
import type { ModelosPanel } from '@modulos/administrar-tienda/presentacion/PanelTiendaContext'
import { ClientesAdminModel } from '@modulos/administrar-clientes/aplicacion/ClientesAdminModel'
import { ClientesAdminHttpService } from '@modulos/administrar-clientes/infraestructura/ClientesAdminHttpService'
import { EmpleadosAdminModel } from '@modulos/administrar-empleados/aplicacion/EmpleadosAdminModel'
import { EmpleadosAdminHttpService } from '@modulos/administrar-empleados/infraestructura/EmpleadosAdminHttpService'
import { MarcasAdminModel } from '@modulos/administrar-marcas/aplicacion/MarcasAdminModel'
import { MarcasAdminHttpService } from '@modulos/administrar-marcas/infraestructura/MarcasAdminHttpService'
import { SubcategoriasAdminModel } from '@modulos/administrar-subcategorias/aplicacion/SubcategoriasAdminModel'
import { SubcategoriasAdminHttpService } from '@modulos/administrar-subcategorias/infraestructura/SubcategoriasAdminHttpService'
import { CombosAdminModel } from '@modulos/administrar-combos/aplicacion/CombosAdminModel'
import { CombosAdminHttpService } from '@modulos/administrar-combos/infraestructura/CombosAdminHttpService'
import { CuentasBancariasModel } from '@modulos/configuracion-tienda/aplicacion/CuentasBancariasModel'
import { CuentasBancariasHttpService } from '@modulos/configuracion-tienda/infraestructura/CuentasBancariasHttpService'
import { CodigosDescuentoModel } from '@modulos/administrar-descuentos/aplicacion/CodigosDescuentoModel'
import { CodigosDescuentoHttpService } from '@modulos/administrar-descuentos/infraestructura/CodigosDescuentoHttpService'
import { ContenidoAdminModel } from '@modulos/administrar-contenido/aplicacion/ContenidoAdminModel'
import { ContenidoAdminHttpService } from '@modulos/administrar-contenido/infraestructura/ContenidoAdminHttpService'
import { ContenidoSitioModel } from '@modulos/contenido-sitio/aplicacion/ContenidoSitioModel'
import { crearModelosCombos, type ModelosCombos } from '@modulos/combos/aplicacion/ModelosCombos'
import { CombosTiendaHttpService } from '@modulos/combos/infraestructura/CombosTiendaHttpService'
import { ComboPendienteStorage } from '@modulos/combos/infraestructura/ComboPendienteStorage'
import { ContenidoSitioHttpGateway } from '@modulos/contenido-sitio/infraestructura/ContenidoSitioHttpGateway'
import { CatalogoHttpGateway } from '@modulos/consultar-catalogo/infraestructura/CatalogoHttpGateway'
import { AgregadoPendienteStorage } from '@modulos/consultar-catalogo/infraestructura/AgregadoPendienteStorage'
import {
  crearModelosCatalogo, invalidarModelosCatalogo, type ModelosCatalogo,
} from '@modulos/consultar-catalogo/aplicacion/ModelosCatalogo'

/**
 * Contenedor singleton de dependencias
 */
class Contenedor {
  // Infraestructura
  private readonly http = httpClient

  // Servicios
  public readonly autenticacionService = new AutenticacionHttpService(this.http)
  public readonly usuarioService = new UsuarioHttpService(this.http)
  public readonly catalogoService = new CatalogoService(this.http)
  public readonly productoService = new ProductoService(this.http)
  public readonly bajaProductoModel = new BajaProductoModel(this.productoService)
  /** Alta y edición de productos (sin estado: lo guarda el formulario). */
  public readonly productoModel = new ProductoModel(this.productoService)
  public readonly catalogoModel = new CatalogoModel(this.catalogoService, this.productoService)
  public readonly gestionarVentaGateway = new GestionarVentaHttpGateway(this.http)
  public readonly perfilGateway = new PerfilHttpGateway(this.http)
  public readonly catalogoGateway = new CatalogoHttpGateway(this.http)

  // Modelos
  public readonly sesionModel: SesionModel
  public readonly modelosVenta: ModelosVenta = crearModelosVenta(this.gestionarVentaGateway)
  public readonly modelosPerfil: ModelosPerfil
  /**
   * CU-01 Consultar catálogo. «Agregar al carrito» de la ficha usa el modelo del pedido en curso
   * del CU-02: así el carrito que se ve en /carrito ya trae la línea agregada (y el backend crea
   * el PedidoVenta PENDIENTE si el cliente aún no tenía).
   */
  public readonly modelosCatalogo: ModelosCatalogo = crearModelosCatalogo(
    this.catalogoGateway,
    { agregar: async (varianteProductoId, cantidad) => { await this.modelosVenta.pedidoEnCurso.agregarAlCarrito(varianteProductoId, cantidad) } },
    new AgregadoPendienteStorage(),
  )

  /** Combos de la tienda: «Agregar al carrito» usa el modelo del pedido en curso del CU-02. */
  public readonly modelosCombos: ModelosCombos = crearModelosCombos(
    new CombosTiendaHttpService(this.http),
    { agregar: async (idCombo, cantidad) => { await this.modelosVenta.pedidoEnCurso.agregarComboAlCarrito(idCombo, cantidad) } },
    new ComboPendienteStorage(),
  )

  public readonly pedidosAdminService = new PedidosAdminHttpService(this.http)

  /** Contenido del inicio y textos del pie que el personal edita en «Contenido del sitio». */
  public readonly contenidoSitio = new ContenidoSitioModel(new ContenidoSitioHttpGateway(this.http))

  /** Panel «Administrar tienda»: pendientes del Inicio y contador de la barra lateral. */
  public readonly modelosPanel: ModelosPanel = { resumen: new ResumenTiendaModel(new ResumenTiendaHttpGateway(this.http)) }

  /** Secciones del panel: Clientes, Empleados y Configuración (solo ADMIN), Marcas, Subcategorías, Códigos, Combos y Contenido del sitio. */
  public readonly modelosAdmin = {
    clientes: new ClientesAdminModel(new ClientesAdminHttpService(this.http)),
    empleados: new EmpleadosAdminModel(new EmpleadosAdminHttpService(this.http)),
    marcas: new MarcasAdminModel(new MarcasAdminHttpService(this.http)),
    subcategorias: new SubcategoriasAdminModel(new SubcategoriasAdminHttpService(this.http)),
    codigos: new CodigosDescuentoModel(new CodigosDescuentoHttpService(this.http)),
    combos: new CombosAdminModel(new CombosAdminHttpService(this.http)),
    contenido: new ContenidoAdminModel(new ContenidoAdminHttpService(this.http)),
    cuentasBancarias: new CuentasBancariasModel(new CuentasBancariasHttpService(this.http)),
  } as const

  // Modelos
  public readonly pedidosAdminModel: PedidosAdminModel

  // Alias para compatibilidad con SesionProvider
  public readonly sesion: ISesion

  constructor() {
    // Crear SesionModel
    this.sesionModel = new SesionModel(this.autenticacionService, this.usuarioService)

    // Gestionar perfil: refresca el nombre del encabezado y cierra la sesión local tras «cerrar en todos lados»
    this.modelosPerfil = crearModelosPerfil(this.perfilGateway, this.sesionModel)

    // CU-04 Administrar Pedidos
    this.pedidosAdminModel = new PedidosAdminModel(this.pedidosAdminService)

    // Alias
    this.sesion = this.sesionModel

    // Configurar callback de expiración de sesión
    this.http.configurarCallbackExpiracion(() => {
      this.sesionModel.establecerAnonimo()
    })

    // Al cerrar o expirar la sesión no deben quedar datos del pedido en memoria
    this.sesionModel.suscribir(() => {
      if (this.sesionModel.obtenerEstado().estado === 'anonimo') {
        reiniciarModelosVenta(this.modelosVenta)
        reiniciarModelosPerfil(this.modelosPerfil)
        this.modelosPanel.resumen.reiniciar()
        Object.values(this.modelosAdmin).forEach((modelo) => modelo.reiniciar())
      }
    })

    // CU-01: el precio de referencia depende del tipo de cliente. Al entrar, salir o cambiar de
    // cuenta se descarta lo consultado y las vistas abiertas vuelven a pedir el catálogo.
    let cuentaAnterior = this.claveCuenta()
    this.sesionModel.suscribir(() => {
      const cuenta = this.claveCuenta()
      if (cuenta === null || cuenta === cuentaAnterior) return
      // La primera verificación no invalida: el backend ya respondió con la cookie de la sesión.
      const habiaCuenta = cuentaAnterior !== null
      cuentaAnterior = cuenta
      if (habiaCuenta) {
        invalidarModelosCatalogo(this.modelosCatalogo)
        this.contenidoSitio.invalidar()
      }
    })
  }

  /** Quién navega: null mientras se verifica la sesión; «anonimo» o el id del usuario. */
  private claveCuenta(): string | null {
    const { estado, usuario } = this.sesionModel.obtenerEstado()
    if (estado === 'cargando') return null
    return estado === 'autenticado' && usuario ? `${usuario.correo}:${usuario.rol}` : 'anonimo'
  }
}

export const contenedor = new Contenedor()
