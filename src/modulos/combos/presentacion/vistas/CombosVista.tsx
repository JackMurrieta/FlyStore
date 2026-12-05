/** /combos · Todos los combos a la venta. */

import { Link } from 'react-router-dom'
import { contenedor } from '@app/contenedor'
import { Texto } from '@compartido/ui'
import { PaginaTienda } from '@modulos/consultar-catalogo/presentacion/componentes/PaginaTienda'
import { ErrorCatalogo, EstadoCatalogo } from '@modulos/consultar-catalogo/presentacion/componentes/EstadosCatalogo'
import { TarjetaCargando } from '@modulos/consultar-catalogo/presentacion/componentes/TarjetaProducto'
import tienda from '@modulos/consultar-catalogo/presentacion/componentes/tienda.module.css'
import { useCombos } from '../hooks/useCombos'
import { TarjetaCombo } from '../componentes/TarjetaCombo'
import estilos from '../componentes/combos.module.css'

export default function CombosVista() {
  const vm = useCombos(contenedor.modelosCombos.lista)
  return (
    <PaginaTienda migas={[{ etiqueta: 'Combos' }]}>
      <header className={estilos.encabezado}>
        <Texto variante="h1" como="h1">Combos</Texto>
        <Texto variante="cuerpo" tono="secundario">
          Productos que combinan, juntos a un precio especial. El precio es el mismo para todos y ya incluye el ahorro.
        </Texto>
      </header>
      {vm.error && vm.combos.length === 0 ? (
        <ErrorCatalogo mensaje={vm.error} alReintentar={() => void vm.recargar()} />
      ) : !vm.cargado ? (
        <div className={estilos.rejilla} aria-busy="true" aria-label="Cargando combos">
          {[0, 1, 2, 3].map((indice) => <TarjetaCargando key={indice} indice={indice} />)}
        </div>
      ) : vm.combos.length === 0 ? (
        <EstadoCatalogo icono="package" titulo="Por ahora no hay combos"
          acciones={<Link to="/" className={tienda.botonSecundario}>Ir al inicio</Link>}>
          Vuelve pronto: aquí aparecerán los combos con precio especial.
        </EstadoCatalogo>
      ) : (
        <div className={estilos.rejilla}>
          {vm.combos.map((combo, indice) => <TarjetaCombo key={combo.id} combo={combo} indice={indice} />)}
        </div>
      )}
    </PaginaTienda>
  )
}
