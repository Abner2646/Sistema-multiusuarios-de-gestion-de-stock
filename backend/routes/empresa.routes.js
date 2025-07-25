const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/usuarioMiddleware.js')
const {handleTokenUpdate} = require('../middleware/usuarioMiddleware.js')

const empresaController = require('../controllers/empresa.controller.js');

//router.get('/',authenticateToken, empresaController.getEmpresas); // BIEN
//router.get('/:id',authenticateToken, empresaController.getEmpresaById); // BIEN
router.get('/', authenticateToken, empresaController.getEmpresasByDueño)
router.post('/',authenticateToken, empresaController.agregarEmpresa); // BIEN
//router.put('/:id',authenticateToken, empresaController.actualizarEmpresaByDueño); // BIEN
//router.delete('/:id',authenticateToken, empresaController.eliminarEmpresaByDueño); // BIEN
router.post('/generarInvitacion', authenticateToken, empresaController.generarInvitacion); //BIEN
router.post('/aceptarInvitacion', authenticateToken, empresaController.aceptarInvitacion); //BIEN
router.post('/abandonarEmpresa' , authenticateToken, empresaController.abandonarEmpresa)

module.exports = router;
