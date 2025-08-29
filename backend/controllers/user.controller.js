const {User} = require('../models/index.js');

// Get all users of the logged-in user's company
const getUsers = async (req, res) => {
  try {
    const { companyId } = req.user;
    const users = await User.getUsers(companyId);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update my username
const updateUsername = async (req, res) => {
  try {
    console.log("Params:", req.user);
    console.log("Body:", req.body);
    const { userId } = req.user;
    const { newUsername } = req.body;

    if (!newUsername) {
      return res.status(400).json({ error: 'New username is required' });
    }

    const updatedUser = await User.updateUsername(userId, newUsername);

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found or not active' });
    }

    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

//Get my coworkers except myself
const getMyCoworkers = async (req, res) => {
  try {
    const {userId} = req.user;
    const { companyId } = req.user;
    
    const user = await User.getMyCoworkers(companyId, userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

//Get my coworkers number
const getMyCoworkersNumber = async (req, res) => {
  try {
    //const {userId} = req.user;
    const { companyId } = req.user;
    
    const user = await User.getMyCoworkersNumber(companyId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Get a specific user from the logged-in user's company
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const { companyId } = req.user;
    
    const user = await User.getUserById(id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Assign a company to a user (global admin only)
const assignCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { companyId } = req.body;
    
    const updatedUser = await User.assignCompany(id, companyId);
    
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Unassign company from a user (global admin only)
const deallocateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    
    const updatedUser = await User.deallocateCompany(id);
    
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update own profile (a user can only update his or her own profile)
const updateMyProfile = async (req, res) => {
  try {
    const { userId } = req.user;
    
    // Only allow updating certain fields in your own profile
    const { username, password } = req.body;
    
    const updateData = {};
    if (username !== undefined) updateData.username = username;
    if (password !== undefined) updateData.password = password;
    
    const updatedUser = await User.updateMyProfile(userId, updateData);
    
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  getUsers,
  getUserById,
  assignCompany,
  deallocateCompany,
  updateMyProfile,
  updateUsername,
  getMyCoworkers,
  getMyCoworkersNumber
};