const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/userMiddleware.js')
const {handleTokenUpdate} = require('../middleware/userMiddleware.js')
const transactionController = require('../controllers/transaction.controller.js');

router.get('/',authenticateToken, transactionController.getTransactionsByCompany);
router.get('/:id',authenticateToken, transactionController.getTransactionByIdByCompany);
router.get('/statistics/me/quantity', authenticateToken, transactionController.getMyTransactionsQuantity);
router.get('/statistics/quantity', authenticateToken, transactionController.getTransactionsQuantity);
router.get('/statistics/sales', authenticateToken, transactionController.getSalesByCompany);
router.post('/',authenticateToken, transactionController.createTransactionWithStockByCompany);
router.delete('/:id',authenticateToken, transactionController.deleteTransactionWithStockByCompany);

module.exports = router;
