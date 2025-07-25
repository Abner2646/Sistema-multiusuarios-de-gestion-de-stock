const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/usuarioMiddleware.js')
const {handleTokenUpdate} = require('../middleware/usuarioMiddleware.js')
const productoController = require('../controllers/producto.controller.js');

router.get('/',authenticateToken, productoController.getProductosByEmpresa);
router.get('/:id',authenticateToken, productoController.getProductoByIdByEmpresa);
router.post('/',authenticateToken, productoController.agregarProducto);
router.put('/:id',authenticateToken, productoController.actualizarProductoByEmpresa);
router.delete('/:id',authenticateToken, productoController.eliminarProductoByEmpresa);

module.exports = router;
