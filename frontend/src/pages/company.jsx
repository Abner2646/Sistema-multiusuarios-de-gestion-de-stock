import React, { useState, useEffect, useRef } from 'react';
import '../styles/company.css';

const CompanyManager = () => {
  const [userInfo, setUserInfo] = useState(null);
  const [currentCompany, setCurrentCompany] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [loading, setLoading] = useState(true);
  const [companyName, setCompanyName] = useState('');
  const [invitationToken, setInvitationToken] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [companyMessages, setCompanyMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  
  // States for the sales chart
  const [salesData, setSalesData] = useState([]);
  const [loadingSales, setLoadingSales] = useState(false);
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  // Function to display messages
  const showMessage = (text, type = 'info') => {
    setMessage({ text, type });
    setTimeout(() => {
      setMessage({ text: '', type: '' });
    }, 5000);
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
    let token = localStorage.getItem('token');
    
    if (!token) {
      const cookies = document.cookie.split(';');
      const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('token='));
      if (tokenCookie) {
        token = tokenCookie.split('=')[1];
      }
    }
    
    return token;
  };

  // Function to make requests with automatic token handling
  const fetchWithAuth = async (url, options = {}) => {
    const token = getCurrentToken();
    
    const defaultOptions = {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    if (token) {
      defaultOptions.headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...defaultOptions,
      ...options
    });

    return response;
  };

  // Function to load sales data
  const loadSalesData = async () => {
    if (!userInfo?.companyId) return;
    
    setLoadingSales(true);
    try {
      const response = await fetchWithAuth('/api/transactions/statistics/sales');
      if (response.ok) {
        const rawSalesData = await response.json();
        
        // Process data for the chart
        const processedData = processSalesDataForChart(rawSalesData);
        setSalesData(processedData);
      } else {
        console.error('Error loading sales data');
      }
    } catch (error) {
      console.error('Error loading sales data:', error);
    } finally {
      setLoadingSales(false);
    }
  };

  // Function to process sales data and group by month
  const processSalesDataForChart = (rawData) => {
    // Filter only stock withdrawals (sales)
    const sales = rawData.filter(item => item.type === 'stockOut');
    
    // Group by month and year
    const salesByMonth = sales.reduce((acc, sale) => {
      const date = new Date(sale.date);
      const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleDateString('es-ES', { month: 'short', year: 'numeric' });
      
      if (!acc[monthYear]) {
        acc[monthYear] = {
          month: monthName,
          sales: 0,
          quantity: 0
        };
      }
      
      acc[monthYear].sales += 1; // Count number of sales
      acc[monthYear].quantity += sale.quantity; // Add quantity sold
      
      return acc;
    }, {});

    // Convert to array and sort by date
    return Object.entries(salesByMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => value)
      .slice(-12); // Last 12 months only
  };

  // Load employees
  const loadEmployees = async () => {
    if (!userInfo?.companyId) return;
    
    setLoadingEmployees(true);
    try {
      const response = await fetchWithAuth('/api/users/company/myCoworkers');
      if (response.ok) {
        const employeesData = await response.json();
        setEmployees(employeesData);
      } else {
        console.error('Error loading employees');
      }
    } catch (error) {
      console.error('Error loading employees:', error);
    } finally {
      setLoadingEmployees(false);
    }
  };

  // Load company messages
  const loadCompanyMessages = async () => {
    if (!userInfo?.companyId) return;
    
    setLoadingMessages(true);
    try {
      const response = await fetchWithAuth('/api/companies/messages');
      if (response.ok) {
        const messagesData = await response.json();
        setCompanyMessages(messagesData.messages || []);
      } else {
        console.error('Error loading messages');
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoadingMessages(false);
    }
  };

  // Send new message
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) {
      showMessage('Please write a message', 'error');
      return;
    }

    setSendingMessage(true);
    try {
      const response = await fetchWithAuth('/api/companies/message', {
        method: 'POST',
        body: JSON.stringify({ message: newMessage })
      });

      if (response.ok) {
        const result = await response.json();
        setNewMessage('');
        showMessage('Message sent successfully', 'success');
        setCompanyMessages(prev => [result.postedMessage, ...prev]);
      } else {
        const error = await response.json();
        showMessage(`Error: ${error.message}`, 'error');
      }
    } catch (error) {
      showMessage('Error sending message: ' + error.message, 'error');
    } finally {
      setSendingMessage(false);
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
          
          if (decoded?.companyId || decoded?.companyId) {
            await getCompaniesByOwner();
          }
        }
      } catch (error) {
        console.error('Error loading user information:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserInfo();
  }, []);

  // Load employees, messages and sales when user info changes
  useEffect(() => {
    if (userInfo?.companyId) {
      loadEmployees();
      loadCompanyMessages();
      loadSalesData();
    }
  }, [userInfo]);

  // Get companies from the owner
  const getCompaniesByOwner = async () => {
    try {
      const response = await fetchWithAuth('/api/companies/');
      if (response.ok) {
        const companies = await response.json();
        if (companies && companies.length > 0) {
          setCurrentCompany(companies[0]);
        }
      }
    } catch (error) {
      console.error('Error getting companies:', error);
    }
  };

  // Create company
  const createCompany = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) {
      showMessage('Please enter the company name', 'error');
      return;
    }

    try {
      const response = await fetchWithAuth('/api/companies/', {
        method: 'POST',
        body: JSON.stringify({ name: companyName })
      });

      if (response.ok) {
        const result = await response.json();
        
        if (result.token) {
          localStorage.setItem('token', result.token);
          const newUserInfo = decodeJWT(result.token);
          setUserInfo(newUserInfo);
        }
        
        showMessage('Company created correctly', 'success');
        setCompanyName('');
        setCurrentCompany(result.company);
        setShowAdminPanel(false);
      } else {
        const error = await response.json();
        showMessage(`Error: ${error.message}`, 'error');
      }
    } catch (error) {
      showMessage('Error creating company: ' + error.message, 'error');
    }
  };

  // Join a company
  const joinCompany = async (e) => {
    e.preventDefault();
    if (!invitationToken.trim()) {
      showMessage('Please enter the invitation code', 'error');
      return;
    }

    try {
      const response = await fetchWithAuth('/api/companies/acceptInvitation', {
        method: 'POST',
        body: JSON.stringify({ invitationToken: invitationToken })
      });

      if (response.ok) {
        const result = await response.json();
        
        if (result.token) {
          localStorage.setItem('token', result.token);
          const newUserInfo = decodeJWT(result.token);
          setUserInfo(newUserInfo);
        }
        
        showMessage('You have successfully joined the company', 'success');
        setInvitationToken('');
        setCurrentCompany(result.company);
        setShowAdminPanel(false);
      } else {
        const error = await response.json();
        showMessage(`Error: ${error.message}`, 'error');
      }
    } catch (error) {
      showMessage('Error joining the company: ' + error.message, 'error');
    }
  };

  // Leaving the company
  const leaveCompany = async () => {
    try {
      const response = await fetchWithAuth('/api/companies/leaveCompany', {
        method: 'POST'
      });

      if (response.ok) {
        const result = await response.json();
        
        if (result.token) {
          localStorage.setItem('token', result.token);
          const newUserInfo = decodeJWT(result.token);
          setUserInfo(newUserInfo);
        }
        
        showMessage('You have successfully left the company', 'success');
        setCurrentCompany(null);
        setEmployees([]);
        setCompanyMessages([]);
        setSalesData([]);
        setShowAdminPanel(false);
      } else {
        const error = await response.json();
        showMessage(`Error: ${error.message}`, 'error');
      }
    } catch (error) {
      showMessage('Error abandoning company: ' + error.message, 'error');
    }
  };

  // Confirm leaving company
  const confirmLeaveCompany = () => {
    showMessage('Are you sure you want to leave the company? Click again to confirm.', 'warning');
    setTimeout(() => {
      const confirmBtn = document.querySelector('.btn-danger');
      if (confirmBtn) {
        confirmBtn.classList.add('confirm-abandon');
        confirmBtn.textContent = 'Confirm Abandonment';
        confirmBtn.onclick = leaveCompany;
        
        setTimeout(() => {
          confirmBtn.classList.remove('confirm-abandon');
          confirmBtn.textContent = 'Leaving the Company';
          confirmBtn.onclick = confirmLeaveCompany;
        }, 10000);
      }
    }, 100);
  };

  // Generate invitation code
  const generateInvitationToken = async () => {
    try {
      const response = await fetchWithAuth('/api/companies/generateInvitation', {
        method: 'POST'
      });

      if (response.ok) {
        const result = await response.json();
        setGeneratedCode(result.invitationToken);
        setShowCode(true);
        showMessage('Invitation code generated successfully', 'success');
      } else {
        const error = await response.json();
        showMessage(`Error: ${error.message}`, 'error');
      }
    } catch (error) {
      showMessage('Error generating invitation code: ' + error.message, 'error');
    }
  };

  // Copy code to clipboard
  const copyCode = () => {
    navigator.clipboard.writeText(generatedCode).then(() => {
      showMessage('Code copied to clipboard', 'success');
    }).catch(() => {
      showMessage('Error copying code', 'error');
    });
  };

  // Navigate to the home page
  const irAlHome = () => {
    window.location.href = '/';
  };

  // Function to draw the custom bar chart
  const drawChart = (canvas, data) => {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    
    // Clean canvas
    ctx.clearRect(0, 0, width, height);
    
    if (!data || data.length === 0) return;
    
    // Chart settings
    const margin = { top: 15, right: 30, bottom: 60, left: 50 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    
    // Finding maximum values
    const maxSales = Math.max(...data.map(d => d.sales));
    const maxQuantity = Math.max(...data.map(d => d.quantity));
    const maxValue = Math.max(maxSales, maxQuantity);
    
    // Bar configuration
    const barWidth = chartWidth / (data.length * 2 + 1) * 0.7;
    const barSpacing = chartWidth / (data.length * 2 + 1) * 0.15;
    
    // Colors
    const salesColor = '#3b82f6';
    const quantityColor = '#10b981';
    
    // Draw background of chart area
    ctx.fillStyle = '#f9fafb';
    ctx.fillRect(margin.left, margin.top, chartWidth, chartHeight);
    
    // Draw grid lines
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    const gridLines = 4;
    for (let i = 0; i <= gridLines; i++) {
      const y = margin.top + (chartHeight / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(margin.left, y);
      ctx.lineTo(margin.left + chartWidth, y);
      ctx.stroke();
    }
    
    // Draw bars and labels
    data.forEach((item, index) => {
      const x = margin.left + (index * 2 + 1) * (barWidth + barSpacing);
      
      // Sales bar
      const salesHeight = (item.sales / maxValue) * chartHeight;
      ctx.fillStyle = salesColor;
      ctx.fillRect(x, margin.top + chartHeight - salesHeight, barWidth, salesHeight);
      
      // Quantity bar
      const quantityHeight = (item.quantity / maxValue) * chartHeight;
      ctx.fillStyle = quantityColor;
      ctx.fillRect(x + barWidth + 3, margin.top + chartHeight - quantityHeight, barWidth, quantityHeight);
      
      // Label of the month
      ctx.fillStyle = '#374151';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      const textX = x + barWidth;
      ctx.save();
      ctx.translate(textX, height - margin.bottom + 15);
      ctx.rotate(-Math.PI / 6);
      ctx.fillText(item.month, 0, 0);
      ctx.restore();
    });
    
    // Draw Y axis with values
    ctx.fillStyle = '#374151';
    ctx.font = '10px Arial';
    ctx.textAlign = 'right';
    for (let i = 0; i <= gridLines; i++) {
      const value = Math.round((maxValue / gridLines) * (gridLines - i));
      const y = margin.top + (chartHeight / gridLines) * i + 3;
      ctx.fillText(value.toString(), margin.left - 8, y);
    }
    
    // Compact legend
    const legendY = height - 25;
    ctx.fillStyle = salesColor;
    ctx.fillRect(margin.left, legendY, 12, 12);
    ctx.fillStyle = '#374151';
    ctx.font = '10px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Ventas', margin.left + 18, legendY + 9);
    
    ctx.fillStyle = quantityColor;
    ctx.fillRect(margin.left + 80, legendY, 12, 12);
    ctx.fillText('Amount', margin.left + 98, legendY + 9);
  };
  
  // Resize canvas and redraw
  const resizeCanvas = () => {
    const canvas = chartRef.current;
    if (!canvas) return;
    
    const container = canvas.parentElement;
    const rect = container.getBoundingClientRect();
    
    // Set canvas size
    canvas.width = rect.width;
    canvas.height = 280;
    
    // Adjust CSS style to avoid blur
    canvas.style.width = rect.width + 'px';
    canvas.style.height = '280px';
    
    // Redraw
    if (salesData.length > 0) {
      drawChart(canvas, salesData);
    }
  };

  // Draw chart when data changes
  useEffect(() => {
    if (salesData.length > 0 && chartRef.current) {
      setTimeout(() => resizeCanvas(), 100);
    }
  }, [salesData]);

  // Resize on window change
  useEffect(() => {
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  // Cleanup of the graph when unmounting a component
  useEffect(() => {
    return () => {
      if (chartRef.current) {
        const ctx = chartRef.current.getContext('2d');
        ctx.clearRect(0, 0, chartRef.current.width, chartRef.current.height);
      }
    };
  }, []);

  const hasCompany = userInfo && (userInfo.companyId || userInfo.companyId);

  if (loading) {
    return (
      <div className="company-manager">
        <div className="container">
          <div className="loading">Cargando configuración...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="company-manager">
      <div className="container">
        {/* Header with user and company information */}
        <div className="header-section">
          <div className="user-welcome">
            <h1>Hola, {userInfo?.username || 'User'}!</h1>
            {hasCompany && currentCompany ? (
              <div className="company-badge">
                <span className="company-icon">🏢</span>
                <span className="company-name">{currentCompany.name}</span>
              </div>
            ) : null}
          </div>
          
          <div className="header-actions">
            <button onClick={irAlHome} className="btn btn-ghost">
              Home
            </button>
            {hasCompany && (
              <button 
                onClick={() => setShowAdminPanel(!showAdminPanel)} 
                className="btn btn-outline"
              >
                {showAdminPanel ? 'Hide Admin' : 'Admin'}
              </button>
            )}
          </div>
        </div>

        {/* Show messages */}
        {message.text && (
          <div className={`message message-${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Main Content */}
        <div className="main-content">
          {hasCompany ? (
            <>
              {/* Chat Section - Main Priority */}
              <div className="chat-section">
                <div className="messages-panel">
                  <div className="section-header">
                    <h2>💬 Team Messages</h2>
                    <span className="message-count">{companyMessages.length}</span>
                  </div>
                  
                  {/* Message Form */}
                  <form onSubmit={sendMessage} className="message-composer">
                    <div className="composer-container">
                      <textarea
                        className="message-input"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Share something with your team..."
                        rows="2"
                        disabled={sendingMessage}
                      />
                      <button 
                        type="submit" 
                        className="btn btn-primary btn-send"
                        disabled={sendingMessage || !newMessage.trim()}
                      >
                        {sendingMessage ? 'Sending...' : 'Send'}
                      </button>
                    </div>
                  </form>

                  {/* Messages List */}
                  <div className="messages-feed">
                    {loadingMessages ? (
                      <div className="loading-state">
                        <div className="loading-spinner"></div>
                        <span>Loading messages...</span>
                      </div>
                    ) : companyMessages.length > 0 ? (
                      <div className="messages-list">
                        {companyMessages.map((msg, index) => (
                          <div key={msg.id || index} className="message-bubble">
                            <div className="message-avatar">
                              {msg.author?.username?.charAt(0).toUpperCase() || '?'}
                            </div>
                            <div className="message-body">
                              <div className="message-meta">
                                <span className="author-name">{msg.author?.username || 'User'}</span>
                                <span className="message-time">
                                  {new Date(msg.createdAt).toLocaleString('es-ES', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                              <div className="message-text">{msg.content}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state">
                        <div className="empty-icon">💭</div>
                        <p>¡Start the conversation!</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Sidebar with Team and Chart */}
              <div className="sidebar-section">
                {/* Team Panel */}
                <div className="team-panel">
                  <div className="section-header compact">
                    <h3>👥 Team</h3>
                    <span className="team-count">{employees.length}</span>
                  </div>
                  
                  <div className="team-list">
                    {loadingEmployees ? (
                      <div className="loading-state compact">
                        <div className="loading-spinner small"></div>
                        <span>Loading...</span>
                      </div>
                    ) : employees.length > 0 ? (
                      employees.slice(0, 4).map((employee, index) => (
                        <div key={index} className="team-member">
                          <div className="member-avatar">
                            {employee.username?.charAt(0).toUpperCase() || '?'}
                          </div>
                          <div className="member-info">
                            <div className="member-name">{employee.username}</div>
                          </div>
                          <div className="member-status online"></div>
                        </div>
                      ))
                    ) : (
                      <div className="empty-state compact">
                        <p>Invite people to join your team</p>
                      </div>
                    )}
                    
                    {employees.length > 4 && (
                      <div className="team-more">
                        +{employees.length - 4} más
                      </div>
                    )}
                  </div>
                </div>

                {/* Sales Chart - Compact */}
                <div className="chart-panel">
                  <div className="section-header compact">
                    <h3>📊 Ventas</h3>
                    <button onClick={loadSalesData} className="btn btn-small btn-ghost" disabled={loadingSales}>
                      {loadingSales ? '⏳' : '🔄'}
                    </button>
                  </div>
                  
                  <div className="chart-container compact">
                    {loadingSales ? (
                      <div className="loading-state compact">
                        <div className="loading-spinner small"></div>
                        <span>Loading...</span>
                      </div>
                    ) : salesData.length > 0 ? (
                      <div className="chart-wrapper">
                        <canvas 
                          ref={chartRef} 
                          id="salesChart"
                          style={{ 
                            maxHeight: '280px',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            backgroundColor: 'white'
                          }}
                        ></canvas>
                      </div>
                    ) : (
                      <div className="empty-state compact">
                        <div className="empty-icon small">📈</div>
                        <p>No sales data</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Admin Panel - Collapsible */}
              {showAdminPanel && (
                <div className="admin-section">
                  <div className="admin-panel">
                    <div className="section-header">
                      <h2>Administration</h2>
                    </div>
                    
                    <div className="admin-grid">
                      <div className="admin-card">
                        <h3>Invite Members</h3>
                        <p>Generate invitation codes for new members</p>
                        <button onClick={generateInvitationToken} className="btn btn-primary">
                          Generate Code
                        </button>
                        
                        {showCode && generatedCode && (
                          <div className="invitation-result">
                            <div className="code-display">
                              <span className="code">{generatedCode}</span>
                              <button onClick={copyCode} className="btn btn-small btn-secondary">
                                Copy
                              </button>
                            </div>
                            <p className="code-help">Share this code with the people you want to invite</p>
                          </div>
                        )}
                      </div>

                      <div className="admin-card danger">
                        <h3>Leave Company</h3>
                        <p>Permanently leave this company</p>
                        <button onClick={confirmLeaveCompany} className="btn btn-danger">
                          Leave
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Setup Section */
            <div className="setup-section">
              <div className="setup-container">
                <div className="setup-hero">
                  <h2>Start your business journey</h2>
                  <p>Start your own business or join an existing team to start collaborating</p>
                </div>

                <div className="setup-options">
                  <div className="setup-card primary">
                    <div className="card-icon">✨</div>
                    <h3>Create My Company</h3>
                    <p>Start your own business and lead your team</p>
                    
                    <div className="setup-form">
                      <input
                        type="text"
                        className="setup-input"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Name of your company"
                        onKeyPress={(e) => e.key === 'Enter' && createCompany(e)}
                      />
                      <button onClick={createCompany} className="btn btn-primary btn-full">
                        Create Company
                      </button>
                    </div>
                  </div>

                  <div className="setup-card secondary">
                    <div className="card-icon">🤝</div>
                    <h3>Join a Team</h3>
                    <p>Have a code? Join an existing team</p>
                    
                    <div className="setup-form">
                      <input
                        type="text"
                        className="setup-input"
                        value={invitationToken}
                        onChange={(e) => setInvitationToken(e.target.value)}
                        placeholder="Invitation code"
                        onKeyPress={(e) => e.key === 'Enter' && joinCompany(e)}
                      />
                      <button onClick={joinCompany} className="btn btn-success btn-full">
                        Join the Team
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyManager;