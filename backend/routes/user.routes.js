const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/userMiddleware.js');
const userController = require('../controllers/user.controller.js');


router.get('/', authenticateToken, userController.getUsers);
router.get('/:id', authenticateToken, userController.getUserById);
router.get('/company/myCoworkers', authenticateToken, userController.getMyCoworkers);
router.get('/company/myCoworkersNumber', authenticateToken, userController.getMyCoworkersNumber);
router.put('/', authenticateToken, userController.updateUsername);

module.exports = router;