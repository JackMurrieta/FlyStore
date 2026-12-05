/**
 * Catálogo centralizado de endpoints del backend
 * ÚNICO lugar con URLs en el proyecto
 *
 * Refleja la estructura de endpoints del backend Spring Boot
 */

const API_BASE = import.meta.env.VITE_API_URL || ''

if (!API_BASE) {
  console.error(
    '[FlyStore] VITE_API_URL no está configurada. Las peticiones al backend fallarán. ' +
    (import.meta.env.MODE === 'production'
      ? 'Configura esta variable en Cloudflare Workers → Settings → Build → Variables.'
      : 'Crea un archivo .env.local con: VITE_API_URL=http://localhost:8080')
  )
}

/**
 * Endpoints de autenticación
 */
export const auth = {
  /**
   * POST /api/auth/login
   * Body: { correo, contrasena }
   * Response: UsuarioSesionDTO (+ cookie HttpOnly)
   */
  login: () => `${API_BASE}/api/auth/login`,

  /**
   * POST /api/auth/registro
   * Body: { nombre, correo, telefono, contrasena }
   * Response: RegistroRespuestaDTO (+ cookie si no requiere confirmación)
   */
  registro: () => `${API_BASE}/api/auth/registro`,

  /**
   * GET /api/auth/google?redirigir=/ruta
   * Navegación completa (no fetch)
   * Redirect: /auth/callback con cookie
   */
  google: (redirigir?: string) => {
    const params = redirigir ? `?redirigir=${encodeURIComponent(redirigir)}` : ''
    return `${API_BASE}/api/auth/google${params}`
  },

  /**
   * GET /api/auth/yo
   * Response: UsuarioSesionDTO
   * Error 401: sin sesión
   */
  yo: () => `${API_BASE}/api/auth/yo`,

  /**
   * POST /api/auth/refresh
   * Response: 204 (renueva cookie)
   */
  refresh: () => `${API_BASE}/api/auth/refresh`,

  /**
   * POST /api/auth/logout
   * Response: 204 (borra cookie)
   */
  logout: () => `${API_BASE}/api/auth/logout`,

  /** POST { correo } → 202 MensajeDTO. Reenvía el correo para confirmar el registro (uno por minuto). */
  reenviarConfirmacion: () => `${API_BASE}/api/auth/reenviar-confirmacion`,

  /** POST { correo } → 202 MensajeDTO. Envía el enlace para restablecer la contraseña. */
  recuperarContrasena: () => `${API_BASE}/api/auth/recuperar-contrasena`,

  /** POST { tokenHash, tipo } → ConfirmacionCuentaDTO (+ cookies). Enlaces de correo con token_hash. */
  confirmar: () => `${API_BASE}/api/auth/confirmar`,

  /** POST → 204. Cierra la sesión en todos los dispositivos y borra las cookies. */
  cerrarSesionGlobal: () => `${API_BASE}/api/auth/cerrar-sesion-global`,
} as const

/**
 * Endpoints de Gestionar perfil (PerfilController). El usuario sale de la cookie de sesión.
 */
export const perfil = {
  /** GET → PerfilDTO · PUT ActualizarPerfilPeticionDTO → PerfilDTO */
  datos: () => `${API_BASE}/api/perfil`,
  /** GET → DireccionEntregaDTO[] (solo clientes) */
  direcciones: () => `${API_BASE}/api/perfil/direcciones`,
  /** PUT → DireccionEntregaDTO[] */
  marcarPredeterminada: (id: number) => `${API_BASE}/api/perfil/direcciones/${id}/predeterminada`,
  /** DELETE → DireccionEntregaDTO[] */
  quitarPredeterminada: () => `${API_BASE}/api/perfil/direcciones/predeterminada`,
  /** DELETE → DireccionEntregaDTO[] (la dirección queda inactiva) */
  direccion: (id: number) => `${API_BASE}/api/perfil/direcciones/${id}`,
  /** POST { correo } → 202 MensajeDTO */
  correo: () => `${API_BASE}/api/perfil/correo`,
  /** PUT { actual, nueva } → 204 (+ cookies renovadas) */
  contrasena: () => `${API_BASE}/api/perfil/contrasena`,
  /** POST { nueva } → 204. Solo con la sesión abierta por el enlace de recuperación. */
  restablecerContrasena: () => `${API_BASE}/api/perfil/contrasena/restablecer`,
} as const

/**
 * Endpoints de usuarios
 */
export const usuarios = {
  /**
   * PUT /api/usuarios/yo/perfil
   * Body: { nombre, telefono }
   * Response: UsuarioSesionDTO
   */
  perfil: () => `${API_BASE}/api/usuarios/yo/perfil`,
} as const

/**
 * Endpoints de carrito y pedidos (CU-02)
 * // SUPUESTO: Rutas pendientes de confirmar con backend
 */
export const pedidos = {
  crear: () => `${API_BASE}/api/pedidos`,
  listar: () => `${API_BASE}/api/pedidos/yo`,
  obtener: (id: number) => `${API_BASE}/api/pedidos/${id}`,
  /** GET /api/pedidos/por-confirmar · personal: pedidos con pago por confirmar (FIFO). */
  porConfirmar: () => `${API_BASE}/api/pedidos/por-confirmar`,
} as const

/**
 * Endpoints de administración de pedidos (CU-04 · AdministrarPedidosController del backend)
 * Rutas protegidas por rol ADMIN o EMPLEADO (JWT en cookie). El JSON de estas rutas usa snake_case.
 * Errores: 404 folio inexistente · 409 el pedido ya no está en el estado que la acción necesita ·
 * 400 falta un dato o es inválido. El personal no cancela pedidos: solo el cliente (ventas.cancelarPedido).
 */
const ADMIN_PEDIDOS = `${API_BASE}/api/admin/pedidos`

export const adminPedidos = {
  /**
   * GET /api/admin/pedidos?texto=&estado=&metodo_pago=&desde=&hasta=&pagina=
   * Response: PaginaPedidosDTO (50 por página; desde y hasta en AAAA-MM-DD, días completos)
   */
  listar: (consulta?: string) => `${ADMIN_PEDIDOS}${consulta ? `?${consulta}` : ''}`,

  /**
   * GET /api/admin/pedidos/{folio}
   * Response: DetallePedidoAdminDTO · 404 si no existe
   */
  detalle: (folio: string) => `${ADMIN_PEDIDOS}/${encodeURIComponent(folio)}`,

  /**
   * POST /api/admin/pedidos/{folio}/pago-efectivo
   * Body: RegistrarPagoEfectivoPeticionDTO · Response: ResultadoAccionDTO · 409 si venció o cambió de estado
   */
  pagoEfectivo: (folio: string) => `${ADMIN_PEDIDOS}/${encodeURIComponent(folio)}/pago-efectivo`,

  /**
   * POST /api/admin/pedidos/{folio}/aprobar-pago → la transferencia pasa a PREPARACION
   * Response: ResultadoAccionDTO · 409 si ya no está en PAGO_EN_REVISION o no alcanza el stock
   */
  aprobarPago: (folio: string) => `${ADMIN_PEDIDOS}/${encodeURIComponent(folio)}/aprobar-pago`,

  /**
   * POST /api/admin/pedidos/{folio}/rechazar-comprobante
   * Body: RechazarComprobantePeticionDTO · Response: ResultadoAccionDTO · vuelve a PENDIENTE_COMPROBANTE con 42 h nuevas
   */
  rechazarComprobante: (folio: string) => `${ADMIN_PEDIDOS}/${encodeURIComponent(folio)}/rechazar-comprobante`,

  /**
   * PATCH /api/admin/pedidos/{folio}/estado
   * Body: ActualizarEstadoPeticionDTO · Response: ResultadoAccionDTO · 409 si la transición no es válida ·
   * 400 si faltan los datos de envío. Efectivo: PAGADO → ENTREGADO; transferencia: PREPARACION → ENVIADO → ENTREGADO
   */
  estado: (folio: string) => `${ADMIN_PEDIDOS}/${encodeURIComponent(folio)}/estado`,
} as const

/**
 * Endpoints de CU-02 Gestionar venta (GestionarVentaController y PedidoController del backend).
 * La identidad del cliente sale de la cookie de sesión: el front nunca envía clienteId.
 */
export const ventas = {
  /** GET → PedidoVentaDTO (pedido en estado PENDIENTE = carrito) */
  pedidoEnCurso: () => `${API_BASE}/api/ventas/pedido-en-curso`,
  /** POST · { varianteProductoId, cantidad } → PedidoVentaDTO. Crea el carrito (PedidoVenta PENDIENTE) si no existe. */
  detalles: () => `${API_BASE}/api/ventas/pedido-en-curso/detalles`,
  /** PATCH ActualizarCantidadPeticionDTO → PedidoVentaDTO */
  cantidad: () => `${API_BASE}/api/ventas/pedido-en-curso/cantidad`,
  /** POST { comboId, cantidad } → PedidoVentaDTO. Agrega combos (crea el carrito si no existe). */
  combos: () => `${API_BASE}/api/ventas/pedido-en-curso/combos`,
  /** PATCH { comboId, cantidad } → PedidoVentaDTO; 0 quita el combo. */
  cantidadCombo: () => `${API_BASE}/api/ventas/pedido-en-curso/combos/cantidad`,
  /** POST AplicarCodigoPeticionDTO → PedidoVentaDTO */
  codigoDescuento: () => `${API_BASE}/api/ventas/pedido-en-curso/codigo-descuento`,
  /** GET → DatosEntregaDTO */
  datosEntrega: () => `${API_BASE}/api/ventas/datos-entrega`,
  /** GET → datos de la cuenta para transferir */
  datosBancarios: () => `${API_BASE}/api/ventas/datos-bancarios`,
  /** POST → FolioDTO (genera o devuelve el folio del pedido en curso) */
  folio: () => `${API_BASE}/api/ventas/pedido-en-curso/folio`,
  /** POST multipart (tipoPago, folio, archivo) → RespuestaValidacionComprobanteDTO */
  comprobantePago: () => `${API_BASE}/api/ventas/pedido-en-curso/comprobante`,
  /** POST PedidoVentaDTO → PedidoVentaDTO registrado */
  registrar: () => `${API_BASE}/api/ventas/pedido-en-curso/registrar`,
  /** GET → PedidoVentaDTO del pedido registrado (datos del ticket) · 404 si no es del cliente */
  pedidoRegistrado: (folio: string) => `${API_BASE}/api/ventas/pedidos/${encodeURIComponent(folio)}`,
  /** POST multipart (archivo) → PedidoVentaDTO · S6: PENDIENTE_COMPROBANTE → PAGO_EN_REVISION */
  comprobantePedidoRegistrado: (folio: string) =>
    `${API_BASE}/api/ventas/pedidos/${encodeURIComponent(folio)}/comprobante`,
  /**
   * POST { motivo } (opcional) → PedidoVentaDTO en CANCELADO. Solo el cliente cancela, y solo
   * APARTADO_PENDIENTE_PAGO o PENDIENTE_COMPROBANTE sin vencer · 409 si ya no se puede.
   */
  cancelarPedido: (folio: string) => `${API_BASE}/api/ventas/pedidos/${encodeURIComponent(folio)}/cancelar`,
  /** GET → PedidoVentaDTO[] · «Mis pedidos»: pedidos registrados del cliente (sin el carrito) */
  misPedidos: () => `${API_BASE}/api/pedidos`,
} as const

export const catalogoAdmin = {
 producto: (id: string) => API_BASE + '/api/productos/' + encodeURIComponent(id),
 productos: () => API_BASE + '/api/productos',
 filtros: () => API_BASE + '/api/catalogo/filtros',
 tallas: (id: string) => API_BASE + '/api/catalogo/categorias/' + encodeURIComponent(id) + '/tallas',
 buscarProductos: (filtros: {texto:string; idCategoria:string; idSubcategoria:string; idMarca:string; estado:string|null}) => {
 const params = new URLSearchParams()
 for (const [clave, valor] of Object.entries(filtros)) if (valor?.trim()) params.set(clave, valor.trim())
 return API_BASE + '/api/productos/buscar?' + params
 },
 /** GET → PaginaProductosDTO · búsqueda acotada por texto (clave o nombre) para elegir productos en el panel */
 buscarPagina: (texto: string, tamano: number) => {
 const params = new URLSearchParams({ texto: texto.trim(), pagina: '0', tamano: String(tamano) })
 return API_BASE + '/api/admin/productos/buscar?' + params
 },
} as const

/**
 * CU-01 Consultar catálogo (ConsultarCatalogoController). Rutas públicas; la cookie de sesión, si
 * existe, solo cambia el precio de referencia al del tipo de cliente.
 */
export const catalogo = {
  /** GET /api/catalogo/{ruta}?texto&marca&subcategoria&talla&color&unidadMedida&precioMin&precioMax&orden&pagina */
  linea: (ruta: string, consulta = '') =>
    `${API_BASE}/api/catalogo/${encodeURIComponent(ruta)}${consulta ? `?${consulta}` : ''}`,
  /** GET /api/catalogo/buscar?texto=…&linea=… (mismos filtros) · búsqueda en toda la tienda */
  buscar: (consulta: string) => `${API_BASE}/api/catalogo/buscar${consulta ? `?${consulta}` : ''}`,
  /** GET /api/catalogo/productos/{id} · ficha con variantes y esquemas de precio */
  producto: (id: number) => `${API_BASE}/api/catalogo/productos/${encodeURIComponent(String(id))}`,
} as const

/**
 * Panel «Administrar tienda» · Clientes, Empleados, Marcas y Códigos de descuento.
 * Rutas del personal (ADMIN y EMPLEADO; Empleados solo ADMIN). El JSON usa snake_case.
 */
const ADMIN = `${API_BASE}/api/admin`

export const adminClientes = {
  /** GET ?texto&tipo&estado&pagina → PaginaClientesDTO (20 por página) */
  listar: (consulta: string) => `${ADMIN}/clientes${consulta ? `?${consulta}` : ''}`,
  /** GET → ClienteDetalleAdminDTO (cliente, direcciones y pedidos) */
  detalle: (id: number) => `${ADMIN}/clientes/${id}`,
  /** PATCH { tipo } → ClienteAdminDTO */
  tipo: (id: number) => `${ADMIN}/clientes/${id}/tipo`,
  /** PATCH { activo } → ClienteAdminDTO · desactivar bloquea su inicio de sesión */
  estado: (id: number) => `${ADMIN}/clientes/${id}/estado`,
} as const

export const adminEmpleados = {
  /** GET → EmpleadoAdminDTO[] · POST InvitarEmpleadoPeticionDTO → 201 EmpleadoAdminDTO (envía la invitación) */
  lista: () => `${ADMIN}/empleados`,
  /** PATCH { activo } → EmpleadoAdminDTO */
  estado: (id: number) => `${ADMIN}/empleados/${id}/estado`,
} as const

export const adminMarcas = {
  /** GET → MarcaAdminDTO[] · POST multipart («marca» JSON + «logo») → 201 MarcaAdminDTO */
  lista: () => `${ADMIN}/marcas`,
  /** PUT multipart → MarcaAdminDTO · DELETE → 204 (409 si tiene productos) */
  marca: (id: number) => `${ADMIN}/marcas/${id}`,
} as const

export const adminCombos = {
  /** GET → ComboAdminDTO[] · POST multipart («combo» JSON + «imagen») → 201 ComboAdminDTO */
  lista: () => `${ADMIN}/combos`,
  /** PUT multipart → ComboAdminDTO · DELETE → BajaComboDTO (borrado o desactivado si tiene pedidos) */
  combo: (id: number) => `${ADMIN}/combos/${id}`,
} as const

export const adminSubcategorias = {
  /** GET → CategoriaSubcategoriasDTO[] (líneas con sus subcategorías) · POST → 201 SubcategoriaAdminDTO */
  lista: () => `${ADMIN}/subcategorias`,
  /** PUT → SubcategoriaAdminDTO (409 si cambia de línea con productos) · DELETE → 204 (409 si tiene productos) */
  subcategoria: (id: number) => `${ADMIN}/subcategorias/${id}`,
} as const

/** Configuración (solo ADMIN). */
export const adminConfiguracion = {
  /** GET → CuentaBancariaAdminDTO[] · POST → 201 CuentaBancariaAdminDTO (409 si la CLABE ya existe) */
  cuentasBancarias: () => `${ADMIN}/configuracion/cuentas-bancarias`,
  /** PUT → CuentaBancariaAdminDTO (activa = true desactiva las demás) · DELETE → 204 */
  cuentaBancaria: (id: number) => `${ADMIN}/configuracion/cuentas-bancarias/${id}`,
} as const

export const adminCodigosDescuento = {
  /** GET → CodigoDescuentoAdminDTO[] · POST GuardarCodigoDescuentoPeticionDTO → 201 */
  lista: () => `${ADMIN}/codigos-descuento`,
  /** PUT GuardarCodigoDescuentoPeticionDTO → CodigoDescuentoAdminDTO */
  codigo: (id: number) => `${ADMIN}/codigos-descuento/${id}`,
  /** PATCH { activo } → CodigoDescuentoAdminDTO */
  estado: (id: number) => `${ADMIN}/codigos-descuento/${id}/estado`,
} as const

/** Contenido del sitio que edita el personal (carrusel, tarjetas promocionales, filas del inicio y textos). */
export const adminContenido = {
  /** GET ?ubicacion=CARRUSEL|PROMOCION → BannerDTO[] · POST multipart («banner» + «imagen» + «imagen_movil») → 201 BannerDTO */
  banners: (ubicacion?: string) => `${ADMIN}/contenido/banners${ubicacion ? `?ubicacion=${encodeURIComponent(ubicacion)}` : ''}`,
  /** PUT multipart → BannerDTO · DELETE → 204 */
  banner: (id: number) => `${ADMIN}/contenido/banners/${id}`,
  /** PUT { ids } → BannerDTO[] en el nuevo orden */
  ordenBanners: (ubicacion: string) => `${ADMIN}/contenido/banners/orden?ubicacion=${encodeURIComponent(ubicacion)}`,
  /** GET → LineaInicioDTO[] (tarjetas de las líneas del inicio) */
  lineas: () => `${ADMIN}/contenido/lineas`,
  /** PUT multipart («linea» + «imagen» + «imagen_movil» opcionales) → LineaInicioDTO */
  linea: (idCategoria: number) => `${ADMIN}/contenido/lineas/${idCategoria}`,
  /** GET → SeccionInicioAdminDTO[] · POST GuardarSeccionInicioPeticionDTO → 201 */
  secciones: () => `${ADMIN}/contenido/secciones`,
  /** PUT → SeccionInicioAdminDTO · DELETE → 204 */
  seccion: (id: number) => `${ADMIN}/contenido/secciones/${id}`,
  /** PUT { ids } → SeccionInicioAdminDTO[] */
  ordenSecciones: () => `${ADMIN}/contenido/secciones/orden`,
  /** GET → TextosSitioDTO · PUT TextosSitioDTO (solo las claves que cambian) */
  textos: () => `${ADMIN}/contenido/textos`,
} as const

/** Contenido público de la tienda (sin sesión; con sesión de cliente las filas usan su precio). */
export const contenido = {
  /** GET → ContenidoInicioDTO */
  inicio: () => `${API_BASE}/api/contenido/inicio`,
  /** GET → TextosSitioDTO */
  sitio: () => `${API_BASE}/api/contenido/sitio`,
} as const

/** Combos a la venta (públicos). Agregarlos al carrito: ventas.combos. */
export const combos = {
  /** GET → ComboTiendaDTO[] (activos, vigentes y con piezas a la venta) */
  lista: () => `${API_BASE}/api/contenido/combos`,
  /** GET → ComboTiendaDTO · 404 si no existe o ya no está a la venta */
  combo: (id: number) => `${API_BASE}/api/contenido/combos/${id}`,
} as const
