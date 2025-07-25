import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/movimientos.css';

export default function Movimientos() {
    const [movimientos, setMovimientos] = useState([]);
    const [productos, setProductos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        tipo: 'entrada',
        cantidad: '',
        observaciones: '',
        fecha: new Date().toISOString().slice(0, 16),
        idProducto: '',
    });
    const [formLoading, setFormLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                
                const token = localStorage.getItem('token');
                
                if (!token) {
                    navigate('/login');
                    return;
                }
                
                // Obtener movimientos
                const movimientosRes = await fetch('http://localhost:3001/api/movimientos', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (movimientosRes.status === 401 || movimientosRes.status === 403) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                
                if (!movimientosRes.ok) {
                    throw new Error('Error al obtener movimientos');
                }
                
                const movimientosData = await movimientosRes.json();
                setMovimientos(movimientosData);
                
                // Obtener productos
                const productosRes = await fetch('http://localhost:3001/api/productos', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (!productosRes.ok) {
                    throw new Error('Error al obtener productos');
                }
                
                const productosData = await productosRes.json();
                setProductos(productosData);
                
            } catch (error) {
                console.error('Error fetching data:', error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setError(null);
        
        try {
            const token = localStorage.getItem('token');
            
            if (!token) {
                navigate('/login');
                return;
            }

            // Validaciones
            if (!formData.tipo || !formData.cantidad || !formData.idProducto) {
                setError('Por favor completa todos los campos obligatorios');
                return;
            }

            if (isNaN(formData.cantidad) || parseInt(formData.cantidad) <= 0) {
                setError('La cantidad debe ser un número mayor a 0');
                return;
            }

            const movimientoData = {
                tipo: formData.tipo,
                cantidad: parseInt(formData.cantidad),
                observaciones: formData.observaciones.trim() || null,
                fecha: formData.fecha ? new Date(formData.fecha).toISOString() : new Date().toISOString(),
                idProducto: parseInt(formData.idProducto),
            };

            const res = await fetch('http://localhost:3001/api/movimientos', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(movimientoData)
            });

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Error al crear el movimiento');
            }

            const movimientoResponse = await res.json();
            
            setMovimientos(prev => [...prev, movimientoResponse]);
            resetForm();
            
        } catch (error) {
            console.error('Error creating movimiento:', error);
            setError(error.message);
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('¿Estás seguro de eliminar este movimiento? Esto afectará el stock del producto.')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:3001/api/movimientos/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            });

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            if (!res.ok) {
                throw new Error('Error al eliminar el movimiento');
            }

            setMovimientos(prev => prev.filter(mov => mov.id !== id));
        } catch (error) {
            console.error('Error deleting movimiento:', error);
            setError(error.message);
        }
    };

    const resetForm = () => {
        setFormData({
            tipo: 'entrada',
            cantidad: '',
            observaciones: '',
            fecha: new Date().toISOString().slice(0, 16),
            idProducto: '',
        });
        setShowForm(false);
        setError(null);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Sin fecha';
        const options = {
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleString('es-ES', options);
    };

    const getTipoClass = (tipo) => {
        switch(tipo) {
            case 'entrada': return 'entrada';
            case 'salida': return 'salida';
            case 'ajuste': return 'ajuste';
            default: return '';
        }
    };

    // Paginación
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentMovimientos = movimientos.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(movimientos.length / itemsPerPage);

    if (loading) {
        return <div>Cargando movimientos...</div>;
    }

    return (
        <div>
            <h1>Lista de Movimientos</h1>
            
            <button onClick={() => setShowForm(!showForm)}>
                {showForm ? 'Cancelar' : 'Agregar Nuevo Movimiento'}
            </button>

            {showForm && (
                <div>
                    <h2>Crear Nuevo Movimiento</h2>
                    {error && <div style={{color: 'red'}}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div>
                            <label>Tipo *</label>
                            <select
                                name="tipo"
                                value={formData.tipo}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="entrada">Entrada</option>
                                <option value="salida">Salida</option>
                                <option value="ajuste">Ajuste</option>
                            </select>
                        </div>

                        <div>
                            <label>Cantidad *</label>
                            <input
                                type="number"
                                name="cantidad"
                                value={formData.cantidad}
                                onChange={handleInputChange}
                                min="1"
                                required
                            />
                        </div>

                        <div>
                            <label>Producto *</label>
                            <select
                                name="idProducto"
                                value={formData.idProducto}
                                onChange={handleInputChange}
                                required
                            >
                                <option value="">Seleccione un producto</option>
                                {productos.map(producto => (
                                    <option key={producto.id} value={producto.id}>
                                        {producto.nombre} (ID: {producto.id})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label>Fecha y Hora</label>
                            <input
                                type="datetime-local"
                                name="fecha"
                                value={formData.fecha}
                                onChange={handleInputChange}
                            />
                        </div>

                        <div>
                            <label>Observaciones</label>
                            <textarea
                                name="observaciones"
                                value={formData.observaciones}
                                onChange={handleInputChange}
                                rows="3"
                            />
                        </div>

                        <button type="submit" disabled={formLoading}>
                            {formLoading ? 'Creando...' : 'Crear Movimiento'}
                        </button>
                        <button type="button" onClick={resetForm}>
                            Cancelar
                        </button>
                    </form>
                </div>
            )}

            {error && !showForm && <div style={{color: 'red'}}>{error}</div>}

            {movimientos.length === 0 ? (
                <p>No hay movimientos disponibles.</p>
            ) : (
                <>
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Tipo</th>
                                <th>Cantidad</th>
                                <th>Producto</th>
                                <th>Fecha</th>
                                <th>Observaciones</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentMovimientos.map((movimiento) => {
                                const producto = productos.find(p => p.id === movimiento.idProducto);
                                return (
                                    <tr key={movimiento.id}>
                                        <td>{movimiento.id}</td>
                                        <td className={getTipoClass(movimiento.tipo)}>
                                            {movimiento.tipo}
                                        </td>
                                        <td>{movimiento.cantidad}</td>
                                        <td>
                                            {producto ? producto.nombre : 'Producto no encontrado'}
                                        </td>
                                        <td>{formatDate(movimiento.fecha)}</td>
                                        <td>{movimiento.observaciones || 'Sin observaciones'}</td>
                                        <td>
                                            <button onClick={() => handleDelete(movimiento.id)}>
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>

                    <div>
                        <button 
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            Anterior
                        </button>
                        <span>Página {currentPage} de {totalPages}</span>
                        <button 
                            onClick={() => setCurrentPage(prev => 
                                indexOfLastItem < movimientos.length ? prev + 1 : prev
                            )}
                            disabled={indexOfLastItem >= movimientos.length}
                        >
                            Siguiente
                        </button>
                    </div>
                </>
            )}
            
            <button onClick={() => navigate('/')}>
                Volver al Home
            </button>
        </div>
    );
}