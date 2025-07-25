import React, { useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const AuthSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useContext(AuthContext);

  useEffect(() => {
    const token = searchParams.get('token');
    const isNewUser = searchParams.get('new') === 'true'; // Detectar si es usuario nuevo
    
    if (token) {
      try {
        // Guardar token en localStorage
        localStorage.setItem('token', token);
        
        // Decodificar el token para obtener los datos del usuario
        const payload = JSON.parse(atob(token.split('.')[1]));
        
        // Actualizar el contexto de autenticación
        login({
          id: payload.id,
          email: payload.email,
          username: payload.username, // Cambiar 'name' por 'username' para consistencia
          role: payload.role,
          token: token
        });
        
        // Mostrar mensaje diferente según si es usuario nuevo o existente
        if (isNewUser) {
          // Opcional: puedes mostrar un toast/notificación en lugar de alert
          setTimeout(() => {
            alert('¡Bienvenido! Tu cuenta ha sido creada exitosamente con Google.');
          }, 500);
        }
        
        // Redirigir al dashboard o página principal
        navigate('/');
        
      } catch (error) {
        console.error('Error al procesar el token:', error);
        alert('Error al procesar la autenticación');
        navigate('/login');
      }
    } else {
      // Si no hay token, redirigir al login
      navigate('/login');
    }
  }, [searchParams, navigate, login]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Procesando autenticación...</p>
      </div>
    </div>
  );
};

export default AuthSuccess;