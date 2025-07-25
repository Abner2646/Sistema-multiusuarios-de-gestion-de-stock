import { useNavigate } from 'react-router-dom';
import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import GoogleLoginButton from '../components/GoogleLoginButton'; // Importar el componente
import '../styles/signUp.css';

export default function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('http://localhost:3001/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username,
                    email,
                    password,
                    role: 'user',
                    permissions: ['read']
                }),
            });

            if (!res.ok) throw new Error('Error al registrarse');

            alert('Usuario creado exitosamente');
            navigate('/login');
        } catch (error) {
            alert('Error al crear usuario.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            <div className="register-card">
                <h1 className="register-title">
                    Crear Cuenta
                </h1>

                {/* Botón de Google Auth */}
                <div className="google-auth-section" style={{ marginBottom: '20px' }}>
                    <GoogleLoginButton />
                </div>

                {/* Separador visual */}
                <div className="divider" style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    margin: '20px 0',
                    color: '#666'
                }}>
                    <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #ddd' }} />
                    <span style={{ padding: '0 15px', fontSize: '14px' }}>o regístrate con email</span>
                    <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #ddd' }} />
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="username" className="form-label">
                            Usuario *
                        </label>
                        <input
                            type="text"
                            id="username"
                            className="form-input"
                            placeholder="Elige un usuario"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="email" className="form-label">
                            Email *
                        </label>
                        <input
                            type="email"
                            id="email"
                            className="form-input"
                            placeholder="Ingresa tu email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password" className="form-label">
                            Contraseña *
                        </label>
                        <input
                            type="password"
                            id="password"
                            className="form-input"
                            placeholder="Elige una contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`submit-button ${loading ? 'submit-button-loading' : ''}`}
                    >
                        {loading ? 'Registrando...' : 'Registrarse'}
                    </button>
                </form>

                <div className="login-link-container">
                    ¿Ya tienes cuenta? <a href="/login" className="login-link">Inicia sesión</a>
                </div>

                <div className="info-text">
                    La contraseña debe contener al menos 8 caracteres.<br />
                    No compartas tus credenciales con terceros.
                </div>
            </div>
        </div>
    );
}