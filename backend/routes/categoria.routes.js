const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/usuarioMiddleware.js')
const {handleTokenUpdate} = require('../middleware/usuarioMiddleware.js')
const categoriaController = require('../controllers/categoria.controller.js');

router.get('/',authenticateToken, categoriaController.getCategoriasByEmpresa); //
router.get('/:id',authenticateToken, categoriaController.getCategoriaByIdByEmpresa); //
router.post('/',authenticateToken, categoriaController.agregarCategoria); //
router.put('/:id',authenticateToken, categoriaController.actualizarCategoriaByIdByEmpresa); //
router.delete('/:id',authenticateToken, categoriaController.eliminarCategoriaByIdByEmpresa); //

module.exports = router;
