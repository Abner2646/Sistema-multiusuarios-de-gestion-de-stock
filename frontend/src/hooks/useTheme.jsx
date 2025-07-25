import { useState, useEffect, useCallback } from 'react';

/**
 * Hook personalizado para gestionar el sistema de temas
 * @returns {Object} Objeto con el tema actual y funciones para manejarlo
 */
export const useTheme = () => {
  // Función para obtener tema guardado
  const getStoredTheme = () => {
    try {
      return localStorage.getItem('theme');
    } catch (error) {
      console.warn('No se puede acceder a localStorage:', error);
      return null;
    }
  };

  // Función para obtener preferencia del sistema
  const getSystemTheme = () => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  };

  // Estado inicial del tema
  const [theme, setTheme] = useState(() => {
    return getStoredTheme() || getSystemTheme();
  });

  // Función para aplicar tema al documento
  const applyTheme = useCallback((newTheme) => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', newTheme);
    }
    
    try {
      localStorage.setItem('theme', newTheme);
    } catch (error) {
      console.warn('No se puede guardar en localStorage:', error);
    }
    
    setTheme(newTheme);
  }, []);

  // Función para alternar tema
  const toggleTheme = useCallback(() => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    applyTheme(newTheme);
  }, [theme, applyTheme]);

  // Función para establecer tema específico
  const setSpecificTheme = useCallback((newTheme) => {
    if (newTheme === 'light' || newTheme === 'dark') {
      applyTheme(newTheme);
    }
  }, [applyTheme]);

  // Verificar si es tema oscuro
  const isDark = theme === 'dark';

  // Efecto para aplicar tema inicial y escuchar cambios del sistema
  useEffect(() => {
    // Aplicar tema inicial
    applyTheme(theme);

    // Escuchar cambios en preferencias del sistema
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      const handleSystemThemeChange = (e) => {
        // Solo cambiar si no hay tema guardado manualmente
        if (!getStoredTheme()) {
          applyTheme(e.matches ? 'dark' : 'light');
        }
      };

      mediaQuery.addEventListener('change', handleSystemThemeChange);

      // Cleanup
      return () => {
        mediaQuery.removeEventListener('change', handleSystemThemeChange);
      };
    }
  }, [theme, applyTheme]);

  return {
    theme,
    isDark,
    toggleTheme,
    setTheme: setSpecificTheme
  };
};