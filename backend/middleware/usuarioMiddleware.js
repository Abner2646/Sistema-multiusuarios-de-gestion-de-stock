// middleware/auth.middleware.js

//----------VERSIÓN CON ID EMPRESA EN EL JWT:

const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

// Cargar variables de entorno
dotenv.config();

// Misma clave secreta que usas en el login
const secretWord = process.env.JWT_SECRET;

const authenticateToken = (req, res, next) => {
  console.log('Headers recibidos:', req.headers);
  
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

  console.log('Token extraído:', token);

  if (!token) {
    return res.status(401).json({ error: 'Token de acceso requerido' });
  }

  jwt.verify(token, secretWord, (err, user) => {
    console.log('Error en JWT verify:', err);
    console.log('Usuario decodificado:', user);
    
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado' });
    }
    
    req.user = {
      userId: user.userId,
      username: user.username,
      role: user.role,
      permissions: user.permissions,
      empresaId: user.empresaId || user.idEmpresa
    };
    console.log('Usuario agregado a req.user:', req.user);
    next();
  });
};

//Modificaciones de GOOGLE----------
/*app.use(cors({
  origin: 'http://localhost:3000', // URL de tu frontend Vite / Antes: 5173
  credentials: true
}));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'tu-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // true en producción con HTTPS
}));

app.use(passport.initialize());
app.use(passport.session());*/
//-----------------------

module.exports = {
  authenticateToken
};
