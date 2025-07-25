import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/home.css';

export default function Home() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [loading, setLoading] = useState(true);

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

    // Cargar información inicial del usuario
    useEffect(() => {
        const loadUserInfo = async () => {
            try {
                const token = getCurrentToken();
                if (token) {
                    const decoded = decodeJWT(token);
                    setUserInfo(decoded);
                }
            } catch (error) {
                console.error('Error cargando información del usuario:', error);
            } finally {
                setLoading(false);
            }
        };

        loadUserInfo();
    }, []);

    if (!user) {
        navigate('/login');
        return null;
    }

    if (loading) {
        return <div className="loading">Cargando...</div>;
    }

    // Verificar si existe idEmpresa o empresaId en el JWT decodificado
    const hasEmpresa = userInfo && (userInfo.idEmpresa || userInfo.empresaId);


        return (
        <div className="home-container">
            <div className="home-header">
                <h1>Bienvenido a tu Panel</h1>
                <p className="user-greeting">Hola, {user.username}! 👋</p>
            </div>
            
            <div className="features-grid">
                <div className="feature-card">
                    <div className="feature-icon">📦</div>
                    <h3>Productos</h3>
                    <p>Administra tu inventario de productos</p>
                    <button 
                        onClick={() => navigate('/productos')}
                        disabled={!hasEmpresa}
                        className={!hasEmpresa ? 'disabled-button' : 'action-button primary-action'}
                    >
                        {!hasEmpresa ? '🔒 Acceder' : 'Gestionar →'}
                    </button>
                </div>
                
                <div className="feature-card">
                    <div className="feature-icon">🏷️</div>
                    <h3>Categorías</h3>
                    <p>Organiza tus productos por categorías</p>
                    <button 
                        onClick={() => navigate('/categorias')}
                        disabled={!hasEmpresa}
                        className={!hasEmpresa ? 'disabled-button' : 'action-button primary-action'}
                    >
                        {!hasEmpresa ? '🔒 Acceder' : 'Gestionar →'}
                    </button>
                </div>
                
                <div className="feature-card">
                    <div className="feature-icon">📊</div>
                    <h3>Movimientos</h3>
                    <p>Tu registro de entradas y salidas</p>
                    <button 
                        onClick={() => navigate('/movimientos')}
                        disabled={!hasEmpresa}
                        className={!hasEmpresa ? 'disabled-button' : 'action-button primary-action'}
                    >
                        {!hasEmpresa ? '🔒 Acceder' : 'Ver historial →'}
                    </button>
                </div>
                
                <div className="feature-card">
                    <div className="feature-icon">🏢</div>
                    <h3>Mi Empresa</h3>
                    <p>Configura los datos de tu negocio</p>
                    <button 
                        onClick={() => navigate('/empresa')}
                        className="action-button secondary-action"
                    >
                        Configurar →
                    </button>
                </div>
            </div>
            
            {!hasEmpresa && (
                <div className="warning-banner">
                    ⚠️ Debes configurar tu empresa para acceder a todas las funciones
                </div>
            )}
            
            <div className="logout-section">
                <button 
                    className="logout-button" 
                    onClick={() => { 
                        logout(); 
                        navigate('/login'); 
                    }}
                >
                    👋 Cerrar sesión
                </button>
            </div>
        </div>
    );
}
