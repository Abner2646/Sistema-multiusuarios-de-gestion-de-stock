import React, { createContext, useContext } from 'react';
import { useTheme } from '../hooks/useTheme';

// Crear el contexto
const ThemeContext = createContext();

/**
 * Proveedor del contexto de tema
 * @param {Object} props - Props del componente
 * @param {React.ReactNode} props.children - Componentes hijos
 */
export const ThemeProvider = ({ children }) => {
  const themeData = useTheme();

  return (
    <ThemeContext.Provider value={themeData}>
      {children}
    </ThemeContext.Provider>
  );
};

/**
 * Hook para usar el contexto de tema
 * @returns {Object} Datos del tema desde el contexto
 */
export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  
  if (context === undefined) {
    throw new Error('useThemeContext debe ser usado dentro de un ThemeProvider');
  }
  
  return context;
};