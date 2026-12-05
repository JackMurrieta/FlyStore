import { describe, expect, it } from 'vitest'
import { TEXTOS_VACIOS, type BorradorBannerTs } from './ContenidoAdminTs'
import { enlaceValido, moverEnOrden, textosCambiados, validarBanner, validarSeccion, validarTextos } from './ReglasContenido'

const borrador = (cambios: Partial<BorradorBannerTs> = {}): BorradorBannerTs => ({
  titulo: '', subtitulo: '', textoBoton: '', enlace: '', activo: true, imagen: null, imagenMovil: null, quitarImagenMovil: false, ...cambios,
})
const foto = (tipo = 'image/webp', bytes = 10) => new File([new Uint8Array(bytes)], 'slide.webp', { type: tipo })

describe('Reglas del contenido del sitio', () => {
  it('el enlace es una ruta de la tienda o una dirección https', () => {
    for (const bueno of ['', '/categoria/caps', '/producto/12?color=3', 'https://wa.me/526441234567']) expect(enlaceValido(bueno), bueno).toBe(true)
    for (const malo of ['//otro.com', 'javascript:alert(1)', 'http://sitio.com', 'categoria/caps', '/con espacio']) expect(enlaceValido(malo), malo).toBe(false)
  })

  it('un slide nuevo necesita foto; la tarjeta promocional necesita título', () => {
    expect(validarBanner('CARRUSEL', borrador(), false).imagen).toBe('Sube la foto del slide')
    expect(validarBanner('CARRUSEL', borrador(), true).imagen).toBeUndefined()
    expect(validarBanner('CARRUSEL', borrador({ imagen: foto('image/gif') }), false).imagen).toMatch(/JPG, PNG o WEBP/)
    expect(validarBanner('CARRUSEL', borrador({ imagen: foto() }), false)).toEqual({})
    expect(validarBanner('CARRUSEL', borrador({ imagenMovil: foto('image/gif') }), true).imagenMovil).toMatch(/JPG, PNG o WEBP/)
    expect(validarBanner('PROMOCION', borrador(), false).titulo).toBe('Escribe el título')
    expect(validarBanner('PROMOCION', borrador({ titulo: 'x'.repeat(41) }), false).titulo).toMatch(/40/)
  })

  it('un botón sin enlace no lleva a ningún lado', () => {
    expect(validarBanner('CARRUSEL', borrador({ textoBoton: 'Ver', imagen: foto() }), false).enlace).toBe('Indica a dónde lleva el botón')
  })

  it('las filas llevan título y máximo 12 productos', () => {
    const producto = (id: number) => ({ id, clave: `C${id}`, nombre: `P${id}`, estado: 'PUBLICADO', imagenUrl: null })
    expect(validarSeccion({ titulo: ' ', subtitulo: '', activo: true, productos: [] }).titulo).toBeDefined()
    expect(validarSeccion({ titulo: 'Nuevos', subtitulo: '', activo: true, productos: Array.from({ length: 13 }, (_, i) => producto(i)) }).productos).toBeDefined()
  })

  it('WhatsApp de 10 a 15 dígitos y correo válido; vacío se permite', () => {
    expect(validarTextos({ ...TEXTOS_VACIOS, 'contacto.whatsapp': '+52 (644) 123-4567' })).toEqual({})
    expect(validarTextos({ ...TEXTOS_VACIOS, 'contacto.whatsapp': '644 123' })['contacto.whatsapp']).toBeDefined()
    expect(validarTextos({ ...TEXTOS_VACIOS, 'contacto.correo': 'sin-arroba' })['contacto.correo']).toBeDefined()
    expect(validarTextos(TEXTOS_VACIOS)).toEqual({})
  })

  it('solo se envían los textos que cambiaron', () => {
    const antes = { ...TEXTOS_VACIOS, 'contacto.ciudad': 'Obregón' }
    expect(textosCambiados(antes, { ...antes, 'contacto.ciudad': ' Obregón ', 'contacto.correo': 'a@b.mx' })).toEqual({ 'contacto.correo': 'a@b.mx' })
  })

  it('mover una posición arma el nuevo orden completo', () => {
    expect(moverEnOrden([1, 2, 3], 3, -1)).toEqual([1, 3, 2])
    expect(moverEnOrden([1, 2, 3], 1, -1)).toBeNull()
    expect(moverEnOrden([1, 2, 3], 3, 1)).toBeNull()
  })
})
