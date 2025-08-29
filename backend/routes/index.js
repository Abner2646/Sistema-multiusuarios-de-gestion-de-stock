const express = require('express');
const router = express.Router();

// Import routes
const productRoutes = require('./product.routes.js');
const loginRoutes = require('./login.routes');
const categoryRoutes = require('./category.routes.js')
const transactionRoutes = require('./transaction.routes.js')
const companyRoutes = require('./company.routes.js')
const userRoutes = require('./user.routes.js')
const singUpRoutes = require('./signUp.routes.js')

// Derive routes
router.use('/products', productRoutes);
router.use('/login', loginRoutes);
router.use('/categories', categoryRoutes);
router.use('/transactions', transactionRoutes);
router.use('/companies', companyRoutes);
router.use('/users', userRoutes)
router.use('/register', singUpRoutes)

// Test route
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'API working correctly',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Example route
router.get('/test', (req, res) => {
  res.json({
    message: 'Test endpoint',
    data: {
      backend: 'Express',
      database: 'PostgreSQL',
      orm: 'Sequelize'
    }
  });
});

module.exports = router;
