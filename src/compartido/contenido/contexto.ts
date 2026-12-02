import { createContext } from 'react'
import type { ITextosSitio } from './ITextosSitio'

/** Textos del sitio inyectados por la app (null en pruebas y demos: se usan los de config/marca). */
export const TextosSitioContext = createContext<ITextosSitio | null>(null)
