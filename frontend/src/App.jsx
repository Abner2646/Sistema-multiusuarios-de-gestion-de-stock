import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/home';
import Login from './pages/login';
import Productos from './pages/productos';
import Categorias from './pages/categorias';
import Movimientos from './pages/movimientos';
import SingUp from './pages/signUp.jsx';
import Empresa from './pages/empresa.jsx'
import AuthSuccess from './components/AuthSuccess';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ThemeToggle from './components/ThemeToggle';

// Importar estilos del sistema de temas PRIMERO
import './styles/theme-system.css';
// Después tus otros estilos específicos si los tienes
// import './styles/theme-override.css';

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <Router>
                    {/* Botón flotante de cambio de tema disponible en todas las páginas */}
                    <ThemeToggle />
                    
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/productos" element={<Productos />} />
                        <Route path="/categorias" element={<Categorias />} />
                        <Route path="/movimientos" element={<Movimientos />} />
                        <Route path="/register" element={<SingUp />} />
                        <Route path="/empresa" element={<Empresa />} />
                        <Route path="/auth-success" element={<AuthSuccess />} />
                    </Routes>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;