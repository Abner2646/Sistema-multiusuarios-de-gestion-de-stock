const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/usuarioMiddleware.js')
const {handleTokenUpdate} = require('../middleware/usuarioMiddleware.js')
const movimientoController = require('../controllers/movimiento.controller.js');

router.get('/',authenticateToken, movimientoController.getMovimientosByEmpresa);
router.get('/:id',authenticateToken, movimientoController.getMovimientoByIdByEmpresa);
router.post('/',authenticateToken, movimientoController.crearMovimientoConStockByEmpresa);
router.delete('/:id',authenticateToken, movimientoController.eliminarMovimientoConStockByEmpresa);

module.exports = router;
