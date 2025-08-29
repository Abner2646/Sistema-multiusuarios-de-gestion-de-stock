import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/categories.css';

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: ''
    });
    const [formLoading, setFormLoading] = useState(false);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const fetchCategories = async () => {
            try {
                setLoading(true);
                setError(null);
                
                const token = localStorage.getItem('token');
                
                if (!token) {
                    navigate('/login');
                    return;
                }
                
                const res = await fetch('http://localhost:3001/api/categories', {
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
                    throw new Error('Error getting categories');
                }
                
                const data = await res.json();
                setCategories(data);
            } catch (error) {
                console.error('Error fetching categories:', error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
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
        
        try {
            const token = localStorage.getItem('token');
            
            if (!token) {
                navigate('/login');
                return;
            }

            // Basic validations
            if (!formData.name.trim()) {
                alert('Please enter a name for the category');
                return;
            }

            const categoryData = {
                name: formData.name.trim(),
                description: formData.description.trim() || null,
                userId: user.id
            };

            const isEditing = editingCategory !== null;
            const url = isEditing 
                ? `http://localhost:3001/api/categories/${editingCategory.id}`
                : 'http://localhost:3001/api/categories';
            
            const method = isEditing ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(categoryData)
            });

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('token');
                navigate('/login');
                return;
            }

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || `Error at ${isEditing ? 'update' : 'create'} the category`);
            }

            const categoryResponse = await res.json();
            
            if (isEditing) {
                setCategories(prev => prev.map(c => 
                    c.id === editingCategory.id ? categoryResponse : c
                ));
                window.location.reload();
            } else {
                setCategories(prev => [...prev, categoryResponse]);
            }
            
            resetForm();
            
        } catch (error) {
            console.error('Error with category:', error);
            alert(`Error at ${editingCategory ? 'update' : 'create'} the category: ${error.message}`);
        } finally {
            setFormLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: ''
        });
        setShowForm(false);
        setEditingCategory(null);
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            description: category.description || ''
        });
        setShowForm(true);
    };

    const handleDelete = async (category) => {
        const confirmDelete = window.confirm(`Are you sure you want to delete the category "${category.name}"?`);
        
        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem('token');
            
            if (!token) {
                navigate('/login');
                return;
            }

            const res = await fetch(`http://localhost:3001/api/categories/${category.id}`, {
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
                throw new Error(errorData.message || 'Error deleting category');
            }

            setCategories(prev => prev.filter(c => c.id !== category.id));

        } catch (error) {
            console.error('Error deleting category:', error);
            alert(`Error deleting category: ${error.message}`);
        }
    };

    if (loading) {
        return (
            <div className="categories-container">
                <div className="categories-header">
                    <div className="categories-header-content">
                        <h1>Categories Management</h1>
                        <p>Organize and manage your product categories</p>
                    </div>
                </div>
                <div className="categories-loading">
                    Loading categories...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="categories-container">
                <div className="categories-header">
                    <div className="categories-header-content">
                        <h1>Categories Management</h1>
                        <p>Organize and manage your product categories</p>
                    </div>
                </div>
                <div className="categories-error">
                    Error: {error}
                </div>
                <div className="categories-back-container">
                    <button className="categories-back-btn" onClick={() => navigate('/')}>
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="categories-container">
            {/* Header */}
            <div className="categories-header">
                <div className="categories-header-content">
                    <h1>Categories Management</h1>
                    <p>Organize and manage your product categories</p>
                </div>
                
                <button
                    onClick={() => setShowForm(!showForm)}
                    className={`categories-action-btn ${showForm ? 'cancel' : 'add'}`}
                >
                    {showForm ? (
                        <>
                            <span className="icon-close">✕</span>
                            Cancel
                        </>
                    ) : (
                        <>
                            <span className="icon-plus">+</span>
                            Add Category
                        </>
                    )}
                </button>
            </div>

            {/* Stats Cards */}
            <div className="categories-stats">
                <div className="categories-stat-card">
                    <div className="categories-stat-icon">
                        <span className="icon-package">📦</span>
                    </div>
                    <div className="categories-stat-content">
                        <h3>{categories.length}</h3>
                        <p>Total Categories</p>
                    </div>
                </div>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="categories-modal-overlay">
                    <div className="categories-modal">
                        <h2>{editingCategory ? 'Edit Category' : 'Create New Category'}</h2>
                        
                        <form onSubmit={handleSubmit}>
                            <div className="categories-form-group">
                                <label className="categories-form-label">
                                    Category Name *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    className="categories-form-input"
                                    placeholder="Enter category name"
                                />
                            </div>

                            <div className="categories-form-group">
                                <label className="categories-form-label">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows={3}
                                    className="categories-form-input categories-form-textarea"
                                    placeholder="Enter category description (optional)"
                                />
                            </div>

                            <div className="categories-form-actions">
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="categories-form-btn secondary"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={formLoading}
                                    className="categories-form-btn primary"
                                >
                                    {formLoading ? (
                                        <>
                                            <div className="categories-spinner" />
                                            {editingCategory ? 'Updating...' : 'Creating...'}
                                        </>
                                    ) : (
                                        <>
                                            <span className="icon-check">✓</span>
                                            {editingCategory ? 'Update Category' : 'Create Category'}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Categories Grid */}
            {categories.length === 0 ? (
                <div className="categories-empty">
                    <div className="categories-empty-icon">
                        <span className="icon-package-large">📦</span>
                    </div>
                    <h3>No categories yet</h3>
                    <p>Create your first category to get started</p>
                </div>
            ) : (
                <div className="categories-grid">
                    {categories.map((category) => (
                        <div key={category.id} className="categories-card">
                            <div className="categories-card-header">
                                <div className="categories-card-meta">
                                    <span className="categories-card-id">
                                        #{category.id}
                                    </span>
                                </div>
                                <h3 className="categories-card-title">
                                    {category.name}
                                </h3>
                                <p className="categories-card-description">
                                    {category.description || 'No description provided'}
                                </p>
                            </div>

                            <div className="categories-card-actions">
                                <button
                                    onClick={() => handleEdit(category)}
                                    className="categories-card-btn edit"
                                >
                                    <span className="icon-edit">✏️</span>
                                    Edit
                                </button>
                                <button
                                    onClick={() => handleDelete(category)}
                                    className="categories-card-btn delete"
                                >
                                    <span className="icon-delete">🗑️</span>
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            {/* Back Button */}
            <div className="categories-back-container">
                <button 
                    onClick={() => navigate('/')}
                    className="categories-back-btn"
                >
                    Back to Home
                </button>
            </div>
        </div>
    );
}