// routes/login.js
const express = require('express');
const router = express.Router();
const LoginController = require('../controllers/sesion.controller.js');

router.post('/', LoginController.signUp); //Iniciar sesión normal

module.exports = router;