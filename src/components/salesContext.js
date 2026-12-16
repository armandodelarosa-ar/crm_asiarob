import { createContext, useContext } from 'react'
export const Sales = createContext(null)
export const useCRM = () => useContext(Sales)
export const roles = ['Asesor', 'Coordinación', 'Mercadotecnia', 'Gerencia', 'Sistemas']
