//¡Importante! Las lógica para el registro e inicio de sesión con ggogle están en el archivo server.js
const Config = require('../config/config.js');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { LoginSchema } = require('../schemas/login.schema.js');
const { User } = require('../models/index.js');
const bcrypt = require('bcrypt');

// Cargar variables de entorno
dotenv.config();

class LoginController {

  async login(req, res) {
    const { username, password, email } = req.body;
    console.log('Datos extraidos:', username, password, email); // Debug

    if (!username || !password) { //¿Por que pide username o contraseña? Debería pedir username o mail
      return res.status(400).json({ error: 'Usuario y contraseña son obligatorios' });
    }

    try {
      console.log('Intentando login con:', username); // Debug
      
      // Buscar usuario por username primero
      let user = await User.findOne({ where: { username: username, activo: true } });
      
      // Si no se encuentra por username, buscar por email
      if (!user) {
        user = await User.findOne({ where: { email: username, activo: true } });
      }
      
      console.log('Usuario encontrado:', user ? 'Sí' : 'No'); // Debug
      
      if (!user) {
        return res.status(401).json({ error: 'Credenciales incorrectas' });
      }

      // Comparar la contraseña encriptada
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Credenciales incorrectas' });
      }

      const secretWord = process.env.JWT_SECRET;
      const expiresIn = process.env.JWT_EXPIRES_IN;

      // Obtener idEmpresa del usuario
      const idEmpresa = user.idEmpresa;

      const tokenPayload = {
        userId: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions
      };

      // Solo agregar idEmpresa/empresaId si existe
      if (idEmpresa) { 
        tokenPayload.idEmpresa = idEmpresa;
        tokenPayload.empresaId = idEmpresa; // Para compatibilidad con middleware
      }

      const token = jwt.sign(tokenPayload, secretWord, { expiresIn: expiresIn });

      const userResponse = {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions
      };

      // Solo incluir idEmpresa en la respuesta si existe
      if (idEmpresa) {
        userResponse.idEmpresa = idEmpresa;
      }

      res.status(200).json({
        token,
        user: userResponse
      });
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ error: 'Error interno del servidor' });
    }
  }

  async signUp(req, res) {
    try {
      const datosUsuario = req.body;
      
      // Validar que el email esté presente
      if (!datosUsuario.email) {
        return res.status(400).json({
          error: 'El email es obligatorio para el registro'
        });
      }
      
      // Crear usuario SIN empresa (se adhiere después)
      const nuevoUsuario = await User.crearUsuarioSinEmpresa(datosUsuario);
      console.log('Usuario creado:', nuevoUsuario);

      res.status(201).json({
        message: 'Usuario creado exitosamente',
        usuario: {
          id: nuevoUsuario.id,
          username: nuevoUsuario.username,
          role: nuevoUsuario.role,
          permissions: nuevoUsuario.permissions || []
          // NO incluir idEmpresa porque no debería existir en este punto
        }
      });
    } catch (error) {
      console.error('Error en signUp:', error);
      res.status(400).json({
        error: 'No se pudo crear el usuario',
        message: error.message
      });
    }
  }

  async getCurrentUser(req, res) {
    res.status(200).json({ user: req.user });
  }
}

module.exports = new LoginController();