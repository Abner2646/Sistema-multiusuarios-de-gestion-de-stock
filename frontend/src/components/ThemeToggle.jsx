import React from 'react';
import { useThemeContext } from '../context/ThemeContext';
import './ThemeToggle.css';

/**
 * Componente de botón para cambiar entre tema claro y oscuro
 * @param {Object} props - Props del componente
 * @param {string} props.position - Posición del botón ('fixed' por defecto)
 * @param {string} props.className - Clases CSS adicionales
 */
const ThemeToggle = ({ 
  position = 'fixed', 
  className = '',
  ...props 
}) => {
  const { theme, isDark, toggleTheme } = useThemeContext();

  const handleClick = () => {
    toggleTheme();
  };

  return (
    <button
      className={`theme-toggle ${position === 'fixed' ? 'theme-toggle--fixed' : ''} ${className}`}
      onClick={handleClick}
      aria-label={`Cambiar a tema ${isDark ? 'claro' : 'oscuro'}`}
      title={`Cambiar a tema ${isDark ? 'claro' : 'oscuro'}`}
      {...props}
    >
      <span className="theme-toggle__icon">
        {isDark ? '☀️' : '🌙'}
      </span>
    </button>
  );
};

export default ThemeToggle;