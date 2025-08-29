//Important! The functions for registering and logging in with Google are in the server.js file

const Config = require('../config/config.js');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { LoginSchema } = require('../schemas/login.schema.js');
const { User } = require('../models/index.js');
const bcrypt = require('bcrypt');

dotenv.config();

class LoginController {

  async login(req, res) {
    const { username, password, email } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    try {      
      // Search user by username first
      let user = await User.findOne({ where: { username: username, active: true } });
      
      // If not found by username, search by email
      if (!user) {
        user = await User.findOne({ where: { email: username, active: true } });
      }
      
      if (!user) {
        return res.status(401).json({ error: 'Incorrect credentials' });
      }

      //Compare the encrypted password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Incorrect credentials' });
      }

      const secretWord = process.env.JWT_SECRET;
      const expiresIn = process.env.JWT_EXPIRES_IN;

      //Get companyId from the user
      const companyId = user.companyId;

      const tokenPayload = {
        userId: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions
      };

      //Only add companyId if it exists
      if (companyId) { 
        tokenPayload.companyId = companyId;
      }

      const token = jwt.sign(tokenPayload, secretWord, { expiresIn: expiresIn });

      const userResponse = {
        id: user.id,
        username: user.username,
        role: user.role,
        permissions: user.permissions
      };

      //Only include companyId in the response if it exists
      if (companyId) {
        userResponse.companyId = companyId;
      }

      res.status(200).json({
        token,
        user: userResponse
      });
    } catch (error) {
      console.error('Error logging in:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }

  async signUp(req, res) {
    try {
      const userData = req.body;
      
      // Validate that the email is present
      if (!userData.email) {
        return res.status(400).json({
          error: 'Email is required for registration'
        });
      }
      
      // Create user WITHOUT company (DO NOT include companyId because it should not exist as soon as a user is created)
      const newUser = await User.createUserWithoutCompany(userData);
      console.log('User created:', newUser);

      res.status(201).json({
        message: 'User created successfully',
        user: {
          id: newUser.id,
          username: newUser.username,
          role: newUser.role,
          permissions: newUser.permissions || []
        }
      });
    } catch (error) {
      console.error('Error in signUp:', error);
      res.status(400).json({
        error: 'The user could not be created',
        message: error.message
      });
    }
  }

  async getCurrentUser(req, res) {
    res.status(200).json({ user: req.user });
  }
}

module.exports = new LoginController();