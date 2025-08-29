import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/products.css';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        purchasePrice: '',
        salePrice: '',
        stock: 0,
        categoryId: '',
        active: true
    });
    const [formLoading, setFormLoading] = useState(false);
    const [filterCategory, setFilterCategory] = useState('');
    const [searchCategory, setSearchCategory] = useState('');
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
                
                // Get products and categories in parallel
                const [productsRes, categoriesRes] = await Promise.all([
                    fetch('http://localhost:3001/api/products', {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    }),
                    fetch('http://localhost:3001/api/categories', {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    })
                ]);
                
                if (productsRes.status === 401 || productsRes.status === 403 || 
                    categoriesRes.status === 401 || categoriesRes.status === 403) {
                    localStorage.removeItem('token');
                    navigate('/login');
                    return;
                }
                
                if (!productsRes.ok || !categoriesRes.ok) {
                    throw new Error('Error getting data');
                }
                
                const productsData = await productsRes.json();
                const categoriesData = await categoriesRes.json();
                
                setProducts(productsData);
                setCategories(categoriesData);
            } catch (error) {
                console.error('Error fetching data:', error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user, navigate]);

    // Function to get the category name
    const getCategoryName = (categoryId) => {
        if (!categoryId) return 'Uncategorized';
        const category = categories.find(cat => cat.id === categoryId);
        return category ? category.name : 'Category not found';
    };

    // Filter products by category
    const filteredProducts = products.filter(product => {
        const meetsFilterCategory = filterCategory === '' || 
            product.categoryId === parseInt(filterCategory);
        
        const fulfillsSearch = searchCategory === '' || 
            getCategoryName(product.categoryId).toLowerCase().includes(searchCategory.toLowerCase());
        
        return meetsFilterCategory && fulfillsSearch;
    });

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        
        try {
            const token = localStorage.getItem('token');
            
            if (!token) {
                navigate('/login');
                return;
            }

            // Basic validations
            if (!formData.name || !formData.purchasePrice || !formData.salePrice) {
                alert('Please complete all required fields');
                return;
            }

            if (parseFloat(formData.purchasePrice) <= 0 || parseFloat(formData.salePrice) <= 0) {
                alert('Prices must be greater than 0');
                return;
            }

            const productData = {
                name: formData.name,
                purchasePrice: parseFloat(formData.purchasePrice),
                salePrice: parseFloat(formData.salePrice),
                stock: parseInt(formData.stock) || 0,
                categoryId: formData.categoryId ? parseInt(formData.categoryId) : null,
                active: formData.active,
                userId: user.id
            };

            const isEditing = editingProduct !== null;
            const url = isEditing 
                ? `http://localhost:3001/api/products/${editingProduct.id}`
                : 'http://localhost:3001/api/products';
            
            const method = isEditing ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productData)
            });

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || `Error at ${isEditing ? 'update' : 'create'} the product`);
            }

            const productResponse = await res.json();
            
            if (isEditing) {
                setProducts(prev => prev.map(p => 
                    p.id === editingProduct.id ? productResponse : p
                ));
            } else {
                setProducts(prev => [...prev, productResponse]);
            }
            
            resetForm();
            
        } catch (error) {
            console.error('Error with product:', error);
            alert(`Error at ${editingProduct ? 'update' : 'create'} the product: ${error.message}`);
        } finally {
            setFormLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            purchasePrice: '',
            salePrice: '',
            stock: 0,
            categoryId: '',
            active: true
        });
        setShowForm(false);
        setEditingProduct(null);
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            purchasePrice: product.purchasePrice.toString(),
            salePrice: product.salePrice.toString(),
            stock: product.stock,
            categoryId: product.categoryId ? product.categoryId.toString() : '',
            active: product.active
        });
        setShowForm(true);
    };

    const handleDelete = async (product) => {
        const confirmDelete = window.confirm(`Are you sure you want to delete the product "${product.name}"?`);
        
        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem('token');
            
            if (!token) {
                navigate('/login');
                return;
            }

            const res = await fetch(`http://localhost:3001/api/products/${product.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || 'Error deleting product');
            }

            setProducts(prev => prev.filter(p => p.id !== product.id));

        } catch (error) {
            console.error('Error deleting product:', error);
            alert(`Error deleting product: ${error.message}`);
        }
    };

    const cleanFilters = () => {
        setFilterCategory('');
        setSearchCategory('');
    };

    // Calculate profit margin for each product
    const calculateProfitMargin = (purchasePrice, salePrice) => {
        const margin = ((salePrice - purchasePrice) / salePrice * 100);
        return margin.toFixed(1);
    };

    if (loading) {
        return (
            <div className="products-page">
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <h2 className="loading-title">Loading Products</h2>
                    <p className="loading-subtitle">Please wait while we fetch your product data...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="products-page">
                <div className="error-container">
                    <div className="error-icon">⚠️</div>
                    <h2 className="error-title">Oops! Something went wrong</h2>
                    <p className="error-message">{error}</p>
                    <button onClick={() => navigate('/')} className="btn btn-primary">
                        ← Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="products-page">
            {/* Header Section */}
            <div className="page-header">
                <div className="header-content">
                    <div className="header-text">
                        <h3 className="page-title">Product Inventory</h3>
                        <p className="page-subtitle">Manage your product catalog and inventory</p>
                    </div>
                    <button 
                        onClick={() => setShowForm(true)}
                        className="btn btn-primary add-product-btn"
                    >
                        + Add New Product
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">📦</div>
                    <div className="stat-content">
                        <div className="stat-number">{products.length}</div>
                        <div className="stat-label">Total Products</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">✅</div>
                    <div className="stat-content">
                        <div className="stat-number">{products.filter(p => p.active).length}</div>
                        <div className="stat-label">Active Products</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">📊</div>
                    <div className="stat-content">
                        <div className="stat-number">{categories.length}</div>
                        <div className="stat-label">Categories</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">⚠️</div>
                    <div className="stat-content">
                        <div className="stat-number">{products.filter(p => p.stock < 10).length}</div>
                        <div className="stat-label">Low Stock</div>
                    </div>
                </div>
            </div>

            {/* Filters Section */}
            <div className="filters-container card">
                <h3 className="filters-title">Filter & Search</h3>
                <div className="filters-grid">
                    <div className="filter-group">
                        <label className="filter-label">Category Filter</label>
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="input filter-select"
                        >
                            <option value="">All Categories</option>
                            {categories.map(category => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="filter-group">
                        <label className="filter-label">Search Category</label>
                        <input
                            type="text"
                            value={searchCategory}
                            onChange={(e) => setSearchCategory(e.target.value)}
                            placeholder="Type category name..."
                            className="input"
                        />
                    </div>
                    
                    <div className="filter-actions">
                        <button 
                            onClick={cleanFilters}
                            className="btn btn-secondary"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>
                
                {(filterCategory || searchCategory) && (
                    <div className="filter-info">
                        Showing <strong>{filteredProducts.length}</strong> of <strong>{products.length}</strong> products
                    </div>
                )}
            </div>

            {/* Products Grid */}
            {filteredProducts.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📦</div>
                    <h3 className="empty-title">No Products Found</h3>
                    <p className="empty-subtitle">
                        {(filterCategory || searchCategory) 
                            ? 'No products match your current filters. Try adjusting your search criteria.' 
                            : 'Start by adding your first product to the inventory.'
                        }
                    </p>
                    {!(filterCategory || searchCategory) && (
                        <button 
                            onClick={() => setShowForm(true)}
                            className="btn btn-primary"
                        >
                            Add First Product
                        </button>
                    )}
                </div>
            ) : (
                <div className="products-grid">
                    {filteredProducts.map((product) => (
                        <div key={product.id} className="product-card card">
                            <div className="product-header">
                                <div className="product-id">#{product.id}</div>
                                <div className={`product-status ${product.active ? 'active' : 'inactive'}`}>
                                    {product.active ? 'Active' : 'Inactive'}
                                </div>
                            </div>
                            
                            <div className="product-content">
                                <h3 className="product-name">{product.name}</h3>
                                <div className="product-category">
                                    <span className="category-badge">
                                        {getCategoryName(product.categoryId)}
                                    </span>
                                </div>
                            </div>

                            <div className="product-pricing">
                                <div className="price-row">
                                    <span className="price-label">Purchase:</span>
                                    <span className="price-value">${product.purchasePrice}</span>
                                </div>
                                <div className="price-row">
                                    <span className="price-label">Sale:</span>
                                    <span className="price-value sale-price">${product.salePrice}</span>
                                </div>
                                <div className="price-row margin-row">
                                    <span className="price-label">Margin:</span>
                                    <span className="margin-value">
                                        {calculateProfitMargin(product.purchasePrice, product.salePrice)}%
                                    </span>
                                </div>
                            </div>

                            <div className="product-stock">
                                <div className={`stock-indicator ${product.stock < 10 ? 'low-stock' : 'normal-stock'}`}>
                                    <span className="stock-label">Stock:</span>
                                    <span className="stock-value">{product.stock} units</span>
                                </div>
                            </div>

                            <div className="product-actions">
                                <button
                                    onClick={() => handleEdit(product)}
                                    className="btn btn-secondary action-btn"
                                >
                                    ✏️ Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(product)}
                                    className="btn btn-danger action-btn"
                                >
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Back to Home Button */}
            <div className="back-home-container">
                <button 
                    onClick={() => navigate('/')}
                    className="btn btn-secondary back-home-btn"
                >
                    ← Back to Home
                </button>
            </div>

            {/* Modal Form */}
            {showForm && (
                <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && resetForm()}>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingProduct ? 'Edit Product' : 'Create New Product'}
                            </h2>
                            <button 
                                onClick={resetForm}
                                className="modal-close"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="product-form">
                            <div className="form-grid">
                                <div className="form-group">
                                    <label htmlFor="name" className="form-label">
                                        Product Name *
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        className="input"
                                        placeholder="Enter product name"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="categoryId" className="form-label">
                                        Category
                                    </label>
                                    <select
                                        id="categoryId"
                                        name="categoryId"
                                        value={formData.categoryId}
                                        onChange={handleInputChange}
                                        className="input"
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(category => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="purchasePrice" className="form-label">
                                        Purchase Price *
                                    </label>
                                    <input
                                        type="number"
                                        id="purchasePrice"
                                        name="purchasePrice"
                                        value={formData.purchasePrice}
                                        onChange={handleInputChange}
                                        step="0.01"
                                        min="0"
                                        required
                                        className="input"
                                        placeholder="0.00"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="salePrice" className="form-label">
                                        Sale Price *
                                    </label>
                                    <input
                                        type="number"
                                        id="salePrice"
                                        name="salePrice"
                                        value={formData.salePrice}
                                        onChange={handleInputChange}
                                        step="0.01"
                                        min="0"
                                        required
                                        className="input"
                                        placeholder="0.00"
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="stock" className="form-label">
                                        Stock Quantity
                                    </label>
                                    <input
                                        type="number"
                                        id="stock"
                                        name="stock"
                                        value={formData.stock}
                                        onChange={handleInputChange}
                                        min="0"
                                        className="input"
                                        placeholder="0"
                                    />
                                </div>

                                <div className="form-group checkbox-group">
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            name="active"
                                            checked={formData.active}
                                            onChange={handleInputChange}
                                            className="checkbox-input"
                                        />
                                        <span className="checkbox-text">Active Product</span>
                                    </label>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button 
                                    type="button" 
                                    onClick={resetForm}
                                    className="btn btn-secondary"
                                    disabled={formLoading}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={formLoading}
                                    className="btn btn-primary"
                                >
                                    {formLoading ? (
                                        <span>
                                            {editingProduct ? '⏳ Updating...' : '⏳ Creating...'}
                                        </span>
                                    ) : (
                                        <span>
                                            {editingProduct ? '✓ Update Product' : '✓ Create Product'}
                                        </span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}