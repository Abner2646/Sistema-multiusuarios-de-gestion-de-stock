const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

const secretWord = process.env.JWT_SECRET;

const authenticateToken = (req, res, next) => {
  console.log('Headers received:', req.headers);
  
  const authHeader = req.headers['authorization'];
  console.log('Authorization header:', authHeader);
  
  let token;

  if (authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else {
      token = authHeader;
    }
  }

  console.log('Token received:', token);

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, secretWord, (err, user) => {
    console.log('Error on JWT verify:', err);
    console.log('User decoded:', user);
    
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    
    req.user = {
      userId: user.userId,
      username: user.username,
      role: user.role,
      permissions: user.permissions,
      companyId: user.companyId || user.companyId
    };
    console.log('User added to req.user:', req.user);
    next();
  });
};

module.exports = {
  authenticateToken
};
