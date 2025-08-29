import { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/home.css';

export default function Home() {
    // ✅ Make sure you also get setUser from the context
    const { user, setUser, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [dashboardStats, setDashboardStats] = useState({
        totalProducts: '--',
        totalCategories: '--',
        companyTransactions: '--',
        lowStock: '--',
        activeProducts: '--',
        totalCategoriesHero: '--',
        totalTransactionsHero: '--'
    });

    // API Configuration - Change these URLs to your real endpoints
    const API_BASE_URL = 'http://localhost:3001/api';
    const API_ENDPOINTS = {
        totalProducts: `${API_BASE_URL}/products/statistics/quantity`,
        totalCategories: `${API_BASE_URL}/categories/statistics/quantity`,
        myTransactions: `${API_BASE_URL}/transactions/statistics/me/quantity`,
        companyTransactions: `${API_BASE_URL}/transactions/statistics/quantity`,
        coworkers: `${API_BASE_URL}/users/company/myCoworkersNumber`,
        /*activeProducts: `${API_BASE_URL}/products/active/count`,
        totalCategoriesHero: `${API_BASE_URL}/categories/count`,
        totalTransactionsHero: `${API_BASE_URL}/transactions/count`*/
    };

    // Function to decode JWT and obtain user information
    const decodeJWT = (token) => {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
        } catch (error) {
            console.error('Error decoding JWT:', error);
            return null;
        }
    };

    // Function to get the current token
    const getCurrentToken = () => {
        // First try to get from localStorage (if it exists)
        let token = localStorage.getItem('token');
        
        // If not in localStorage, try extracting cookies
        if (!token) {
            const cookies = document.cookie.split(';');
            const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('token='));
            if (tokenCookie) {
                token = tokenCookie.split('=')[1];
            }
        }
        
        return token;
    };

    // Function to capitalize the first letter of the username
    const capitalizeFirstLetter = (string) => {
        if (!string) return '';
        return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
    };

    // 
    const fetchStat = async (endpoint, token) => {
        try {
            const response = await fetch(endpoint, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                //return data.count || data.value || data || 0;
                return typeof data === 'number' ? data : 0;
            } else {
                console.error(`Error fetching ${endpoint}:`, response.status);
                return 0;
            }
        } catch (error) {
            console.error(`Error fetching ${endpoint}:`, error);
            return 0;
        }
    };

    // Function to fetch dashboard statistics
    const fetchDashboardStats = async () => {
        const token = getCurrentToken();
        if (!token) return;

        try {
            // Fetch all statistics in parallel
            const [
                totalProducts,
                totalCategories,
                companyTransactions,
                coworkers,
                activeProducts,
                totalCategoriesHero,
                totalTransactionsHero
            ] = await Promise.all([
                fetchStat(API_ENDPOINTS.totalProducts, token),
                fetchStat(API_ENDPOINTS.totalCategories, token),
                fetchStat(API_ENDPOINTS.companyTransactions, token),
                fetchStat(API_ENDPOINTS.coworkers, token),
                fetchStat(API_ENDPOINTS.activeProducts, token),
                fetchStat(API_ENDPOINTS.totalCategoriesHero, token),
                fetchStat(API_ENDPOINTS.totalTransactionsHero, token)
            ]);

            setDashboardStats({
                totalProducts,
                totalCategories,
                companyTransactions,
                coworkers,
                activeProducts,
                totalCategoriesHero,
                totalTransactionsHero
            });
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
        }
    };

    // Load initial user information
    useEffect(() => {
        const loadUserInfo = async () => {
            try {
                const token = getCurrentToken();
                if (token) {
                    const decoded = decodeJWT(token);
                    setUserInfo(decoded);
                }
            } catch (error) {
                console.error('Error loading user information:', error);
            } finally {
                setLoading(false);
            }
        };

        loadUserInfo();
    }, []);

    // Check if companyId exists in the decoded JWT
    const hasCompany = userInfo && (userInfo.companyId);

    // Load dashboard stats when component mounts (for hero section)
    useEffect(() => {
        if (!loading) {
            fetchDashboardStats();
        }
    }, [loading]);

    // Reload dashboard stats when company info changes
    useEffect(() => {
        if (hasCompany && !loading) {
            fetchDashboardStats();
        }
    }, [hasCompany]);

    if (!user) {
        navigate('/login');
        return null;
    }

    if (loading) {
        return (
                <div className="loading-spinner">
                    <div className="spinner"></div>
                    <p>Loading dashboard...</p>
                </div>
        );
    }

    const handleExportExcel = async () => {
        try {
            const token = getCurrentToken();
            const response = await fetch("http://localhost:3001/api/transactions", {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                cache: "no-store"
            });

            if (!response.ok) throw new Error("Error getting data");

            const data = await response.json();

            // Check if it is an array or a number
            let csvContent;
            
            if (Array.isArray(data)) {
                // If it is an array of transactions
                const csvRows = [
                    // Headers del CSV
                    "ID, Type, Quantity, Observations, Date, Time, Product ID, User ID, Company ID"
                ];
                
                // Add each transaction as a row
                data.forEach(transaction => {
                    const date = new Date(transaction.date);
                    const formattedDate = date.toLocaleDateString('es-AR');
                    const formattedTime = date.toLocaleTimeString('es-AR');
                    
                    const row = [
                        transaction.id,
                        transaction.type === 'stockIn' ? 'stockIn' : 'stockOut',
                        transaction.quantity,
                        transaction.observations || 'No comments',
                        `"${formattedDate}"`,
                        `"${formattedTime}"`,
                        transaction.productId,
                        transaction.userId,
                        transaction.companyId
                    ].join(',');
                    
                    csvRows.push(row);
                });
                
                csvContent = csvRows.join('\n');
                
            } else {
                // If it's just a number (as before)
                csvContent = [
                    "Concept, Quantity, Export Date, Export Time",
                    `"Total Products",${data},"${new Date().toLocaleDateString('es-AR')}","${new Date().toLocaleTimeString('es-AR')}"`
                ].join('\n');
            }

            // Create Blob and download
            const blob = new Blob([csvContent], { 
                type: 'text/csv;charset=utf-8;' 
            });

            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            
            // File name according to data type
            const fileName = Array.isArray(data) 
                ? `transactions_${new Date().toISOString().split('T')[0]}.csv`
                : `stats_${new Date().toISOString().split('T')[0]}.csv`;
            
            link.setAttribute('href', url);
            link.setAttribute('download', fileName);
            link.style.visibility = 'hidden';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            console.log(`CSV exported successfully: ${data.length || 1} records`);
            
        } catch (error) {
            console.error("Error exporting CSV:", error);
            alert("Error exporting data. Check the console for details..");
        }
    };

    const handleExportTransactions = async () => {
        try {
            const token = getCurrentToken();
            const response = await fetch("http://localhost:3001/api/transactions", {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                cache: "no-store"
            });

            if (!response.ok) throw new Error("Error getting data");
            const transactions = await response.json();

            if (!Array.isArray(transactions)) {
                throw new Error("Data is not an array of transactions");
            }

            // More descriptive headers in Spanish
            const csvRows = [
                "Transaction ID, Movement Type, Amount, Observations, Date, Time, Product ID, User ID, Company ID"
            ];
            
            // Process each transaction
            transactions.forEach(tx => {
                const date = new Date(tx.date);
                const transactionType = tx.type === 'stockIn' ? 'Stock Entry' : 
                                    tx.type === 'stockOut' ? 'Stock Exit' : tx.type;
                
                const row = [
                    tx.id,
                    `"${transactionType}"`,
                    tx.quantity,
                    `"${tx.observations || 'No comments'}"`,
                    `"${date.toLocaleDateString('es-AR')}"`,
                    `"${date.toLocaleTimeString('es-AR')}"`,
                    tx.productId,
                    tx.userId,
                    tx.companyId
                ].join(',');
                
                csvRows.push(row);
            });
            
            const csvContent = csvRows.join('\n');
            
            // Create and download
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            
            link.setAttribute('href', url);
            link.setAttribute('download', `transaction_history${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            console.log(`Exported ${transactions.length} transactions`);
            
        } catch (error) {
            console.error("Error exporting transactions:", error);
            alert("Error exporting transactions: " + error.message);
        }
    };

    const token = localStorage.getItem("token") 
           || sessionStorage.getItem("token");

    const handleExportWithSummary = async () => {
        try {
            const token = getCurrentToken();
            const response = await fetch("http://localhost:3001/api/transactions", {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                cache: "no-store"
            });

            if (!response.ok) throw new Error("Error getting data");
            const transactions = await response.json();

            if (!Array.isArray(transactions)) {
                throw new Error("Data is not an array of transactions");
            }

            // Calculate summary
            const totalTransactions = transactions.length;
            const stockInCount = transactions.filter(tx => tx.type === 'stockIn').length;
            const stockOutCount = transactions.filter(tx => tx.type === 'stockOut').length;
            const totalQuantityIn = transactions
                .filter(tx => tx.type === 'stockIn')
                .reduce((sum, tx) => sum + tx.quantity, 0);
            const totalQuantityOut = transactions
                .filter(tx => tx.type === 'stockOut')
                .reduce((sum, tx) => sum + tx.quantity, 0);

            // Create CSV with summary and detail
            const csvRows = [
                "=== SUMMARY ===",
                "Concept,Valor",
                `"Total de Transacciones",${totalTransactions}`,
                `"Stock Entries",${stockInCount}`,
                `"Stock Exits",${stockOutCount}`,
                `"Total Amount Entry",${totalQuantityIn}`,
                `"Total Amount Output",${totalQuantityOut}`,
                `"Net Balance",${totalQuantityIn - totalQuantityOut}`,
                "",
                "=== TRANSACTION DETAILS ===",
                "ID, Type, Quantity, Observations, Date, Time, Product ID, User ID"
            ];
            
            // Add details of each transaction
            transactions.forEach(tx => {
                const date = new Date(tx.date);
                const type = tx.type === 'stockIn' ? 'Inputs' : 'Outputs';
                
                csvRows.push([
                    tx.id,
                    `"${tipo}"`,
                    tx.quantity,
                    `"${tx.observations || 'No comments'}"`,
                    `"${date.toLocaleDateString('es-AR')}"`,
                    `"${date.toLocaleTimeString('es-AR')}"`,
                    tx.productId,
                    tx.userId
                ].join(','));
            });
            
            const csvContent = csvRows.join('\n');
            
            // Download
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            
            link.setAttribute('href', url);
            link.setAttribute('download', `full_transaction_report_${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            console.log(`Full report: ${totalTransactions} transactions, ${stockInCount} inputs, ${stockOutCount} outputs`);
            
        } catch (error) {
            console.error("Error exporting full report:", error);
            alert("Error al exportar el reporte: " + error.message);
        }
    };

    // ✅ Fixed function to update username
    const handleUpdateUsername = async () => {
        const newUsername = prompt("Enter the new username:", user.username);
        if (!newUsername || newUsername.trim() === '' || newUsername === user.newUsername) return;

        try {
            const token = getCurrentToken();
            const res = await fetch("http://localhost:3001/api/users", {
                method: "PUT",
                headers: { 
                    "Content-Type": "application/json",
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                },
                body: JSON.stringify({ newUsername: newUsernme.trim() }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || "Error al actualizar el nombre");
            }

            const updatedUser = await res.json();
            
            // ✅ Update the context immediately
            setUser(updatedUser);

            // ✅ Also update localStorage for persistence
            const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
            const updatedStoredUser = { ...storedUser, username: updatedUser.username };
            localStorage.setItem("user", JSON.stringify(updatedStoredUser));

            console.log("Username updated successfully:", updatedUser.username);
            
        } catch (err) {
            console.error("Error updating name:", err);
            alert("Error updating username: " + err.message);
        }
    };

    return (
        <>
            {/* Hero Section */}
            <div className="hero-section">
                <div className="hero-content">
                    
                    <h3 className="hero-title">
                        Welcome back, {capitalizeFirstLetter(user.username)}
                    </h3>
                    <p className="hero-subtitle">
                        Take control of your inventory with intelligent stock management and real-time insights
                    </p>
                    {/* Small My Company button */}
                    <button 
                        className="company-mini-btn"
                        onClick={() => navigate('/company')}
                        title={hasCompany ? 'Edit Company Settings' : 'Setup Company'}
                    >
                        🏢 My Company
                    </button>
                </div>
                <div className="hero-visual">
                    <div className="stats-preview">
                        <h3>Your stats</h3>
                        <div className="preview-item">
                            <span className="preview-number">{dashboardStats.totalProducts}</span>
                            <span className="preview-label">Products</span>
                        </div>
                        <div className="preview-item">
                            <span className="preview-number">{dashboardStats.totalCategories}</span>
                            <span className="preview-label">Categories</span>
                        </div>
                        <div className="preview-item">
                            <span className="preview-number">{dashboardStats.companyTransactions}</span>
                            <span className="preview-label">Transactions</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Company Warning */}
            {!hasCompany && (
                <div className="alert-banner">
                    <div className="alert-icon">⚠️</div>
                    <div className="alert-content">
                        <h3>Setup Required</h3>
                        <p>You need to configure your company settings to access all system functions</p>
                    </div>
                    <button 
                        className="alert-action btn btn-primary"
                        onClick={() => navigate('/company')}
                    >
                        Setup Now
                    </button>
                </div>
            )}

            {/* Features Grid */}
            <div className="dashboard-grid">
                <div className="grid-header">
                    
                    <h1>Quick access to all management functions</h1>
                </div>

                <div className="features-grid">
                    {/* Products Card */}
                    <div className={`feature-card ${!hasCompany ? 'feature-disabled' : 'feature-enabled'}`}>
                        <div className="feature-header">
                            <div className="feature-icon products-icon">
                                <span>📦</span>
                            </div>
                            <div className="feature-status">
                                {hasCompany ? (
                                    <span className="status-badge active">Active</span>
                                ) : (
                                    <span className="status-badge locked">🔒 Locked</span>
                                )}
                            </div>
                        </div>
                        <div className="feature-content">
                            <h3>Products</h3>
                            <p>Manage your complete inventory with real-time stock control</p>
                            <div className="feature-stats">
                                <span className="stat-item">• Add, update & remove items</span>
                                <span className="stat-item">• Real-time stock monitoring</span>
                                <span className="stat-item">• Low inventory alerts</span>
                            </div>
                        </div>
                        <button 
                            onClick={() => navigate('/products')}
                            disabled={!hasCompany}
                            className={`feature-button ${!hasCompany ? 'btn-disabled' : 'btn btn-primary'}`}
                        >
                            {!hasCompany ? 'Setup Company First' : 'Products (Alt + P)'}
                            <span className="button-arrow">→</span>
                        </button>
                    </div>

                    {/* Categories Card */}
                    <div className={`feature-card ${!hasCompany ? 'feature-disabled' : 'feature-enabled'}`}>
                        <div className="feature-header">
                            <div className="feature-icon categories-icon">
                                <span>🏷️</span>
                            </div>
                            <div className="feature-status">
                                {hasCompany ? (
                                    <span className="status-badge active">Active</span>
                                ) : (
                                    <span className="status-badge locked">🔒 Locked</span>
                                )}
                            </div>
                        </div>
                        <div className="feature-content">
                            <h3>Categories</h3>
                            <p>Organize your products intelligently for more efficient management</p>
                            <div className="feature-stats">
                                <span className="stat-item">• Create and edit categories</span>
                                <span className="stat-item">• Smart filtering & search</span>
                                <span className="stat-item">• Organized product grouping</span>
                            </div>
                        </div>
                        <button 
                            onClick={() => navigate('/categories')}
                            disabled={!hasCompany}
                            className={`feature-button ${!hasCompany ? 'btn-disabled' : 'btn btn-primary'}`}
                        >
                            {!hasCompany ? 'Setup Company First' : 'Categories (Alt + C)'}
                            <span className="button-arrow">→</span>
                        </button>
                    </div>

                    {/* Transactions Card */}
                    <div className={`feature-card ${!hasCompany ? 'feature-disabled' : 'feature-enabled'}`}>
                        <div className="feature-header">
                            <div className="feature-icon transactions-icon">
                                <span>📊</span>
                            </div>
                            <div className="feature-status">
                                {hasCompany ? (
                                    <span className="status-badge active">Active</span>
                                ) : (
                                    <span className="status-badge locked">🔒 Locked</span>
                                )}
                            </div>
                        </div>
                        <div className="feature-content">
                            <h3>Transactions</h3>
                            <p>Complete history of stock entries and exits with full traceability</p>
                            <div className="feature-stats">
                                <span className="stat-item">• Full transaction history</span>
                                <span className="stat-item">• Entry & exit tracking</span>
                                <span className="stat-item">• Data export</span>
                            </div>
                        </div>
                        <button 
                            onClick={() => navigate('/transactions')}
                            disabled={!hasCompany}
                            className={`feature-button ${!hasCompany ? 'btn-disabled' : 'btn btn-primary'}`}
                        >
                            {!hasCompany ? 'Setup Company First' : 'Transactions (Alt + T)'}
                            <span className="button-arrow">→</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick Stats Section */}
            {hasCompany && (
                <div className="quick-stats">
                    <h3>Your Company Statistics</h3>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon">📦</div>
                            <div className="stat-info">
                                <span className="stat-label">Total Products</span>
                                <span className="stat-value">{dashboardStats.totalProducts}</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">🏷️</div>
                            <div className="stat-info">
                                <span className="stat-label">Categories</span>
                                <span className="stat-value">{dashboardStats.totalCategories}</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">📈</div>
                            <div className="stat-info">
                                <span className="stat-label">Total transactions</span>
                                <span className="stat-value">{dashboardStats.companyTransactions}</span>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">👤</div>
                            <div className="stat-info">
                                <span className="stat-label">Employees</span>
                                <span className="stat-value">{dashboardStats.coworkers}</span>
                            </div>
                        </div>
                    </div>
                    <div className="quick-stats">
                        <button 
                            className="export-btn" 
                            onClick={handleExportExcel}
                        >
                            📑 Export my transaction history to Excel (CSV)
                        </button>
                    </div>
                </div>
            )}

            {/* User Actions */}
            <div className="user-actions">
                <div className="user-profile">
                    <div className="profile-avatar">
                        <span>{capitalizeFirstLetter(user.username).charAt(0)}</span>
                    </div>
                    <div className="profile-info">
                        <h4>
                            {user.username}
                            <button
                                onClick={handleUpdateUsername}
                                className="edit-button"
                                title="Edit username"
                            >
                                ✏️
                            </button>
                        </h4>
                        <p>System Administrator</p>
                    </div>
                </div>
                <button 
                    className="logout-button btn btn-secondary" 
                    onClick={() => { 
                        logout(); 
                        navigate('/login'); 
                    }}
                >
                    <span className="logout-icon">👋</span>
                    Sign Out
                </button>
            </div>
        </>
    );
}