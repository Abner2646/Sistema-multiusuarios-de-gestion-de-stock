const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/userMiddleware.js')
const {handleTokenUpdate} = require('../middleware/userMiddleware.js')
const productController = require('../controllers/product.controller.js');

router.get('/',authenticateToken, productController.getProductsByCompany);
router.get('/:id',authenticateToken, productController.getProductByIdByCompany);
router.get('/statistics/quantity', authenticateToken, productController.getProductsQuantity)
router.post('/',authenticateToken, productController.addProduct);
router.put('/:id',authenticateToken, productController.updateProductByCompany);
router.delete('/:id',authenticateToken, productController.deleteProductByCompany);

module.exports = router;
