const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/userMiddleware.js')
const {handleTokenUpdate} = require('../middleware/userMiddleware.js')
const categoryController = require('../controllers/category.controller.js');

router.get('/',authenticateToken, categoryController.getCategoriesByCompany);
router.get('/:id',authenticateToken, categoryController.getCategoryByIdByCompany);
router.get('/statistics/quantity',authenticateToken, categoryController.getCategoriesQuantity);
router.post('/',authenticateToken, categoryController.addCategory);
router.put('/:id',authenticateToken, categoryController.updateCategoryByIdByCompany);
router.delete('/:id',authenticateToken, categoryController.removeCategoryByIdByCompany);

module.exports = router;
