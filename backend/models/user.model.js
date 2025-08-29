const initUser = require('./entities/user.entity');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();
const secretWord = process.env.JWT_SECRET;

// Helper function to generate updated JWT
const generateUpdatedJWT = (user) => {
  const payload = {
    userId: user.id,
    username: user.username,
    role: user.role,
    permissions: user.permissions || [],
    companyId: user.companyId
  };
  
  return jwt.sign(payload, secretWord, { expiresIn: '24h' });
};

function createUserModel(sequelize) {
  const User = initUser(sequelize);

  // Find user by username and validate their hashed password
  User.findByCredentials = async (username, password) => {
    const user = await User.find({
      where: {
        username: username,
        active: true
      }
    });

    if (!user) return null;

    const isPasswordValid = await bcrypt.compare(password, user.password);
    return isPasswordValid ? user : null;
  };


  // Get my coworkers except myself
  User.getMyCoworkers = async (companyId, userId) => {
    try {
      const coworkers = await User.findAll({
        where: {
          companyId: companyId,
          active: true
        }
      });

      // Exclude myself
      return coworkers.filter(user => user.id !== userId);
    } catch (error) {
      console.error("Error en getMyCoworkers:", error);
      throw error;
    }
  };

  // Get number of coworkers including myself
  User.getMyCoworkersNumber = async (companyId) => {
    try {
      const count = await User.count({
        where: {
          companyId: companyId,
          active: true
        }
      });

      return count;
    } catch (error) {
      console.error("Error en getMyCoworkersNumber:", error);
      throw error;
    }
  };

  // Update username
  User.updateUsername = async (userId, newUsername) => {
    const [updated] = await User.update(
      { username: newUsername },
      { where: { id: userId, active: true } }
    );

    if (updated === 0) return null;

    // Returns the updated user
    return await User.findOne({ where: { id: userId, active: true } });
  };

  // get a user by ID
  User.getUserById = async (id) => {
    return await User.findOne({
      where: {
        id: id,
        active: true
      }
    });
  };

  // get users by company
  User.getUsers = async () => {
    return await User.findAll({
      where: {
        active: true
      },
      order: [['username', 'ASC']]
    });
  };

  // Method to create a user without a company
  User.createUserWithoutCompany = async (userData) => {
    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
    userData.password = hashedPassword;

    const newUser = await User.create(userData);
    
    // Generate JWT for the new user
    const newToken = generateUpdatedJWT(newUser);

    return {
      user: newUser,
      token: newToken
    };
  };

  return User;
}

module.exports = createUserModel;