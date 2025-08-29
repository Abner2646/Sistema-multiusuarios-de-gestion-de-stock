import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/transactions.css';

export default function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        type: 'stockIn',
        quantity: '',
        observations: '',
        date: new Date().toISOString().slice(0, 16),
        productId: '',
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
                
                // Get transactions
                const transactionsRes = await fetch('http://localhost:3001/api/transactions', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (transactionsRes.status === 401 || transactionsRes.status === 403) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                
                if (!transactionsRes.ok) {
                    throw new Error('Error getting moves');
                }
                
                const transactionsData = await transactionsRes.json();
                setTransactions(transactionsData);
                
                // Get products
                const productsRes = await fetch('http://localhost:3001/api/products', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (!productsRes.ok) {
                    throw new Error('Error getting products');
                }
                
                const productsData = await productsRes.json();
                setProducts(productsData);
                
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

            // Validations
            if (!formData.type || !formData.quantity || !formData.productId) {
                setError('Please complete all required fields');
                return;
            }

            if (isNaN(formData.quantity) || parseInt(formData.quantity) <= 0) {
                setError('The amount must be a number greater than 0');
                return;
            }

            const transactionData = {
                type: formData.type,
                quantity: parseInt(formData.quantity),
                observations: formData.observations.trim() || null,
                date: formData.date ? new Date(formData.date).toISOString() : new Date().toISOString(),
                productId: parseInt(formData.productId),
                userId: user.userId
            };

            const res = await fetch('http://localhost:3001/api/transactions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(transactionData)
            });

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Error creating movement');
            }

            const transactionResponse = await res.json();
            
            setTransactions(prev => [...prev, transactionResponse]);
            resetForm();
            
        } catch (error) {
            console.error('Error creating transaction:', error);
            setError(error.message);
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this transaction? This will affect the product´s stock.")) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:3001/api/transactions/${id}`, {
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
                throw new Error('Error deleting movement');
            }

            setTransactions(prev => prev.filter(mov => mov.id !== id));
        } catch (error) {
            console.error('Error deleting transaction:', error);
            setError(error.message);
        }
    };

    const resetForm = () => {
        setFormData({
            type: 'stockIn',
            quantity: '',
            observations: '',
            date: new Date().toISOString().slice(0, 16),
            productId: '',
        });
        setShowForm(false);
        setError(null);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Undated';
        const options = {
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleString('es-ES', options);
    };

    const getTypeLabel = (type) => {
        switch(type) {
            case 'stockIn': return 'Stock In';
            case 'stockOut': return 'Stock Out';
            case 'adjustment': return 'Adjustment';
            default: return type;
        }
    };

    // Pagination
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentTransactions = transactions.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(transactions.length / itemsPerPage);

    if (loading) {
        return (
            <div className="transactions-container">
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <span>Loading transactions...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="transactions-container">
            {/* Header */}
            <header className="transactions-header">
                <h1 className="transactions-title">Inventory Movements</h1>
                <button 
                    className="add-transaction-btn"
                    onClick={() => setShowForm(!showForm)}
                >
                    {showForm ? '✕ Cancel' : '+ Add New Transaction'}
                </button>
            </header>

            {/* Form */}
            {showForm && (
                <div className="transaction-form">
                    <h2 className="form-title">Create New Transaction</h2>
                    
                    {error && <div className="error-message">{error}</div>}
                    
                    <form onSubmit={handleSubmit}>
                        <div className="form-grid">
                            <div className="form-group">
                                <label className="form-label required">Type</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleInputChange}
                                    className="form-select"
                                    required
                                >
                                    <option value="stockIn">Stock In</option>
                                    <option value="stockOut">Stock Out</option>
                                    <option value="adjustment">Adjustment</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label required">Quantity</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleInputChange}
                                    className="form-input"
                                    min="1"
                                    placeholder="Enter quantity"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label required">Product</label>
                                <select
                                    name="productId"
                                    value={formData.productId}
                                    onChange={handleInputChange}
                                    className="form-select"
                                    required
                                >
                                    <option value="">Select a product</option>
                                    {products.map(product => (
                                        <option key={product.id} value={product.id}>
                                            {product.name} (ID: {product.id})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Date and Time</label>
                                <input
                                    type="datetime-local"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleInputChange}
                                    className="form-input"
                                />
                            </div>

                            <div className="form-group full-width">
                                <label className="form-label">Observations</label>
                                <textarea
                                    name="observations"
                                    value={formData.observations}
                                    onChange={handleInputChange}
                                    className="form-textarea"
                                    rows="3"
                                    placeholder="Optional observations or notes..."
                                />
                            </div>
                        </div>

                        <div className="form-buttons">
                            <button 
                                type="button" 
                                onClick={resetForm}
                                className="form-btn form-btn-secondary"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={formLoading}
                                className="form-btn form-btn-primary"
                            >
                                {formLoading ? 'Creating...' : 'Create Transaction'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Error Display (when not in form) */}
            {error && !showForm && <div className="error-message">{error}</div>}

            {/* Transactions List */}
            {transactions.length === 0 ? (
                <div className="empty-state">
                    <p className="empty-state-text">No transactions available.</p>
                    <p className="empty-state-text">Start by adding your first transaction!</p>
                </div>
            ) : (
                <>
                    <div className="transactions-table-container">
                        <table className="transactions-table">
                            <thead className="table-header">
                                <tr>
                                    <th>ID</th>
                                    <th>Type</th>
                                    <th>Quantity</th>
                                    <th>Product</th>
                                    <th>Date</th>
                                    <th>Observations</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentTransactions.map((transaction) => {
                                    const product = products.find(p => p.id === transaction.productId);
                                    return (
                                        <tr key={transaction.id} className="table-row">
                                            <td className="table-cell">#{transaction.id}</td>
                                            <td className="table-cell">
                                                <span className={`transaction-type ${transaction.type}`}>
                                                    {getTypeLabel(transaction.type)}
                                                </span>
                                            </td>
                                            <td className="table-cell">{transaction.quantity}</td>
                                            <td className="table-cell">
                                                {product ? product.name : 'Product not found'}
                                            </td>
                                            <td className="table-cell">{formatDate(transaction.date)}</td>
                                            <td className="table-cell">
                                                {transaction.observations || 'No comments'}
                                            </td>
                                            <td className="table-cell">
                                                <button 
                                                    onClick={() => handleDelete(transaction.id)}
                                                    className="action-btn"
                                                    title="Delete transaction"
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="pagination">
                        <button 
                            className="pagination-btn"
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            ← Previous
                        </button>
                        <span className="pagination-info">
                            Page {currentPage} of {totalPages}
                        </span>
                        <button 
                            className="pagination-btn"
                            onClick={() => setCurrentPage(prev => 
                                indexOfLastItem < transactions.length ? prev + 1 : prev
                            )}
                            disabled={indexOfLastItem >= transactions.length}
                        >
                            Next →
                        </button>
                    </div>
                </>
            )}
            
            {/* Back Button */}
            <button 
                onClick={() => navigate('/')}
                className="back-btn"
            >
                ← Back to Home
            </button>
        </div>
    );
}