// routes/login.js
const express = require('express');
const router = express.Router();
const LoginController = require('../controllers/session.controller.js');

router.post('/', LoginController.signUp);

module.exports = router;