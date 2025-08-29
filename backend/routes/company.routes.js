const {Router} = require('express');
const router = Router();
const {authenticateToken} = require('../middleware/userMiddleware.js')
const {handleTokenUpdate} = require('../middleware/userMiddleware.js')

const companyController = require('../controllers/company.controller.js');

router.get('/', authenticateToken, companyController.getCompanyByOwner)
router.get('/messages' , authenticateToken, companyController.getMessages)
router.post('/',authenticateToken, companyController.addCompany);
router.post('/generateInvitation', authenticateToken, companyController.generateInvitation);
router.post('/acceptInvitation', authenticateToken, companyController.acceptInvitation);
router.post('/leaveCompany' , authenticateToken, companyController.leaveCompany)
router.post('/message' , authenticateToken, companyController.postMessage)

module.exports = router;
