const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/usuarioMiddleware.js');
const userController = require('../controllers/user.controller.js');

// RUTAS SEGURAS (filtran por empresa del usuario logueado)
router.get('/', authenticateToken, userController.getUsers); //BIEN
router.get('/:id', authenticateToken, userController.getUserById); //BIEN
//router.post('/', authenticateToken, userController.createUser); //No hace falta porque la forma correcta de agregar un usuario es por el login/create
//router.put('/:id', authenticateToken, userController.updateUser); //<---------- El error está en que para actualizar me pide empresa y el usuario podría no tener empresa. Pero si solo pido id para hacer id:id podría meter en el json cualquier empres a la que en vertdad no corresponde
router.delete('/:id', authenticateToken, userController.deleteUser);
//router.patch('/:id/toggle-status', authenticateToken, userController.toggleUserStatus);
//router.get('/role/:role', authenticateToken, userController.getUsersByRole);

// RUTAS MENOS SEGURAS (para administradores globales o casos especiales)
// Descomenta las que necesites según tu sistema de permisos
/*
router.get('/admin/all', authenticateToken, userController.getAllUsers);
router.get('/admin/:id', authenticateToken, userController.getUserByIdGlobal);
router.put('/admin/:id', authenticateToken, userController.updateUserGlobal);
router.delete('/admin/:id/unassign-empresa', authenticateToken, userController.desasignarEmpresa);
*/

// RUTA PARA ACTUALIZAR PERFIL PROPIO
router.put('/profile/me', authenticateToken, userController.updateMyProfile); //FALTA

module.exports = router;