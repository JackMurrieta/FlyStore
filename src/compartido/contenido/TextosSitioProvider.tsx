/**
 * Proveedor de los textos del sitio (inyección de dependencias, igual que ContadorCarritoProvider).
 */

import type { ReactNode } from 'react'
import type { ITextosSitio } from './ITextosSitio'
import { TextosSitioContext } from './contexto'

export interface TextosSitioProviderProps {
  readonly textos: ITextosSitio
  readonly children: ReactNode
}

export function TextosSitioProvider({ textos, children }: TextosSitioProviderProps) {
  return <TextosSitioContext.Provider value={textos}>{children}</TextosSitioContext.Provider>
}
