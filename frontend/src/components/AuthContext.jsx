import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload,
        token: action.payload.token
      };
    case 'LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        token: null
      };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, {
    isAuthenticated: false,
    user: null,
    token: localStorage.getItem('token')
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Verificar si el token es válido - CORREGIR URL
      axios.get('http://localhost:3001/api/profile', { // Cambiar puerto de 3000 a 3001
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(response => {
        dispatch({ 
          type: 'LOGIN', 
          payload: { ...response.data, token } 
        });
      })
      .catch((error) => {
        console.error('Token inválido o expirado:', error);
        localStorage.removeItem('token');
        dispatch({ type: 'LOGOUT' });
      });
    }
  }, []);

  const login = (userData) => {
    // Asegurar que el token se guarde en localStorage si viene en userData
    if (userData.token) {
      localStorage.setItem('token', userData.token);
    }
    dispatch({ type: 'LOGIN', payload: userData });
  };

  const logout = async () => {
    try {
      // CORREGIR URL del logout
      await axios.post('http://localhost:3001/auth/logout', {}, { // Cambiar puerto de 3000 a 3001
        headers: { Authorization: `Bearer ${state.token}` }
      });
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      localStorage.removeItem('token');
      dispatch({ type: 'LOGOUT' });
    }
  };

  // Función auxiliar para obtener datos del usuario desde el token JWT
  const getUserFromToken = (token) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id: payload.id,
        email: payload.email,
        username: payload.username,
        role: payload.role,
        token: token
      };
    } catch (error) {
      console.error('Error al decodificar token:', error);
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      logout,
      getUserFromToken // Exponer la función por si la necesitas en otros componentes
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export { AuthContext };