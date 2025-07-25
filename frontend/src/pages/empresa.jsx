import React, { useState, useEffect } from 'react';
import '../styles/empresa.css';

const EmpresaManager = () => {
  const [userInfo, setUserInfo] = useState(null);
  const [empresaActual, setEmpresaActual] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nombreEmpresa, setNombreEmpresa] = useState('');
  const [codigoInvitacion, setCodigoInvitacion] = useState('');
  const [codigoGenerado, setCodigoGenerado] = useState('');
  const [showCodigo, setShowCodigo] = useState(false);

  // Función para decodificar JWT y obtener info del usuario
  const decodeJWT = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error decodificando JWT:', error);
      return null;
    }
  };

  // Función para obtener el token actual
  const getCurrentToken = () => {
    // Primero intentar obtener de localStorage (si existe)
    let token = localStorage.getItem('token');
    
    // Si no está en localStorage, intentar extraer de cookies
    if (!token) {
      const cookies = document.cookie.split(';');
      const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('token='));
      if (tokenCookie) {
        token = tokenCookie.split('=')[1];
      }
    }
    
    return token;
  };

  // Función para hacer peticiones con manejo de token automático
  const fetchWithAuth = async (url, options = {}) => {
    const token = getCurrentToken();
    
    const defaultOptions = {
      credentials: 'include', // Para incluir cookies
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    // Si tenemos token, agregarlo a headers
    if (token) {
      defaultOptions.headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...defaultOptions,
      ...options
    });

    return response;
  };

  // Cargar información inicial del usuario
  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const token = getCurrentToken();
        if (token) {
          const decoded = decodeJWT(token);
          setUserInfo(decoded);
          
          // Si el usuario tiene empresa, obtener información de la empresa
          if (decoded?.idEmpresa || decoded?.empresaId) {
            await obtenerEmpresasDelDueño();
          }
        }
      } catch (error) {
        console.error('Error cargando información del usuario:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserInfo();
  }, []);

  // Obtener empresas del dueño
  const obtenerEmpresasDelDueño = async () => {
    try {
      const response = await fetchWithAuth('/api/empresas/');
      if (response.ok) {
        const empresas = await response.json();
        if (empresas && empresas.length > 0) {
          setEmpresaActual(empresas[0]); // Asumiendo que el usuario tiene una empresa
        }
      }
    } catch (error) {
      console.error('Error obteniendo empresas:', error);
    }
  };

  // Crear empresa
  const crearEmpresa = async (e) => {
    e.preventDefault();
    if (!nombreEmpresa.trim()) {
      alert('Por favor ingrese el nombre de la empresa');
      return;
    }

    try {
      const response = await fetchWithAuth('/api/empresas/', {
        method: 'POST',
        body: JSON.stringify({ nombre: nombreEmpresa })
      });

      if (response.ok) {
        const result = await response.json();
        
        // Si hay un nuevo token, guardarlo
        if (result.token) {
          localStorage.setItem('token', result.token);
          const newUserInfo = decodeJWT(result.token);
          setUserInfo(newUserInfo);
        }
        
        alert('Empresa creada correctamente');
        setNombreEmpresa('');
        setEmpresaActual(result.empresa);
      } else {
        const error = await response.json();
        alert(`Error: ${error.message}`);
      }
    } catch (error) {
      alert('Error creando empresa: ' + error.message);
    }
  };

  // Unirse a empresa
  const unirseAEmpresa = async (e) => {
    e.preventDefault();
    if (!codigoInvitacion.trim()) {
      alert('Por favor ingrese el código de invitación');
      return;
    }

    try {
      const response = await fetchWithAuth('/api/empresas/aceptarInvitacion', {
        method: 'POST',
        body: JSON.stringify({ tokenInvitacion: codigoInvitacion })
      });

      if (response.ok) {
        const result = await response.json();
        
        // Si hay un nuevo token, guardarlo
        if (result.token) {
          localStorage.setItem('token', result.token);
          const newUserInfo = decodeJWT(result.token);
          setUserInfo(newUserInfo);
        }
        
        alert('Te has unido a la empresa correctamente');
        setCodigoInvitacion('');
        setEmpresaActual(result.empresa);
      } else {
        const error = await response.json();
        alert(`Error: ${error.message}`);
      }
    } catch (error) {
      alert('Error uniéndose a empresa: ' + error.message);
    }
  };

  // Abandonar empresa
  const abandonarEmpresa = async () => {
    if (!confirm('¿Estás seguro de que quieres abandonar la empresa?')) {
      return;
    }

    try {
      const response = await fetchWithAuth('/api/empresas/abandonarEmpresa', {
        method: 'POST'
      });

      if (response.ok) {
        const result = await response.json();
        
        // Si hay un nuevo token, guardarlo
        if (result.token) {
          localStorage.setItem('token', result.token);
          const newUserInfo = decodeJWT(result.token);
          setUserInfo(newUserInfo);
        }
        
        alert('Has abandonado la empresa correctamente');
        setEmpresaActual(null);
      } else {
        const error = await response.json();
        alert(`Error: ${error.message}`);
      }
    } catch (error) {
      alert('Error abandonando empresa: ' + error.message);
    }
  };

  // Generar código de invitación
  const generarCodigoInvitacion = async () => {
    try {
      const response = await fetchWithAuth('/api/empresas/generarInvitacion', {
        method: 'POST'
      });

      if (response.ok) {
        const result = await response.json();
        setCodigoGenerado(result.tokenInvitacion);
        setShowCodigo(true);
      } else {
        const error = await response.json();
        alert(`Error: ${error.message}`);
      }
    } catch (error) {
      alert('Error generando código de invitación: ' + error.message);
    }
  };

  // Copiar código al portapapeles
  const copiarCodigo = () => {
    navigator.clipboard.writeText(codigoGenerado).then(() => {
      alert('Código copiado al portapapeles');
    }).catch(() => {
      alert('Error al copiar código');
    });
  };

  const tieneEmpresa = userInfo && (userInfo.idEmpresa || userInfo.empresaId);

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  return (
    <div className="empresa-manager">
      <div className="container">
        <h1>Gestión de Empresas</h1>
        
        {userInfo && (
          <div className="user-info">
            <p>Bienvenido, <strong>{userInfo.username}</strong></p>
            {tieneEmpresa && empresaActual && (
              <div className="empresa-actual">
                <h3>Tu Empresa Actual:</h3>
                <p><strong>{empresaActual.nombre}</strong></p>
              </div>
            )}
          </div>
        )}

        <div className="actions-container">
          {!tieneEmpresa ? (
            <>
              {/* Crear Empresa */}
              <div className="card">
                <h2>Crear Nueva Empresa</h2>
                <div className="form-container">
                  <div className="form-group">
                    <label htmlFor="nombreEmpresa">Nombre de la Empresa:</label>
                    <input
                      type="text"
                      id="nombreEmpresa"
                      value={nombreEmpresa}
                      onChange={(e) => setNombreEmpresa(e.target.value)}
                      placeholder="Ingrese el nombre de su empresa"
                      onKeyPress={(e) => e.key === 'Enter' && crearEmpresa(e)}
                    />
                  </div>
                  <button onClick={crearEmpresa} className="btn btn-primary">
                    Crear Empresa
                  </button>
                </div>
              </div>

              {/* Unirse a Empresa */}
              <div className="card">
                <h2>Unirse a una Empresa</h2>
                <div className="form-container">
                  <div className="form-group">
                    <label htmlFor="codigoInvitacion">Código de Invitación:</label>
                    <input
                      type="text"
                      id="codigoInvitacion"
                      value={codigoInvitacion}
                      onChange={(e) => setCodigoInvitacion(e.target.value)}
                      placeholder="Ingrese el código de invitación"
                      onKeyPress={(e) => e.key === 'Enter' && unirseAEmpresa(e)}
                    />
                  </div>
                  <button onClick={unirseAEmpresa} className="btn btn-success">
                    Unirse a Empresa
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Abandonar Empresa */}
              <div className="card">
                <h2>Gestionar Membresía</h2>
                <button onClick={abandonarEmpresa} className="btn btn-danger">
                  Abandonar Empresa
                </button>
              </div>

              {/* Invitar a Empresa */}
              <div className="card">
                <h2>Invitar Usuarios</h2>
                <button onClick={generarCodigoInvitacion} className="btn btn-info">
                  Generar Código de Invitación
                </button>
                
                {showCodigo && codigoGenerado && (
                  <div className="codigo-container">
                    <h3>Código de Invitación:</h3>
                    <div className="codigo-display">
                      <span className="codigo">{codigoGenerado}</span>
                      <button onClick={copiarCodigo} className="btn btn-small">
                        Copiar
                      </button>
                    </div>
                    <p className="codigo-info">
                      Comparte este código con las personas que quieras invitar a tu empresa.
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmpresaManager;