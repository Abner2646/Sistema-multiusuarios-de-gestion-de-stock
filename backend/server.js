const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();


const { sequelize } = require('./models');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3001;

//Modificaciones GOOGLE---------------------------------------------------------------------------------------------------------------------
//------------------------------------------------------------------------------------------------------------------------------------------
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const session = require('express-session');
const jwt = require('jsonwebtoken');

// Middleware básico
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Configuración de sesiones
app.use(session({
  secret: process.env.SESSION_SECRET || 'palabra',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

// Inicializar Passport
app.use(passport.initialize());
app.use(passport.session());

// Configuración de Google OAuth Strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const { User } = require('./models/index');
    
    // Buscar usuario existente por googleId
    let existingUser = await User.findOne({ 
      where: { googleId: profile.id } 
    });
    
    if (existingUser) {
      return done(null, { 
        ...existingUser.dataValues, 
        isNewUser: false 
      });
    }
    
    // Buscar si ya existe un usuario con ese email
    let userByEmail = await User.findOne({ 
      where: { email: profile.emails[0].value } 
    });
    
    if (userByEmail) {
      await userByEmail.update({ 
        googleId: profile.id,
        picture: profile.photos[0].value 
      });
      return done(null, { 
        ...userByEmail.dataValues, 
        isNewUser: false 
      });
    }
    
    // Crear nuevo usuario
    const newUser = await User.create({
      googleId: profile.id,
      email: profile.emails[0].value,
      username: profile.displayName || profile.emails[0].value.split('@')[0],
      picture: profile.photos[0].value,
      role: 'user',
      permissions: ['read']
    });
    
    return done(null, { 
      ...newUser.dataValues, 
      isNewUser: true 
    });
    
  } catch (error) {
    console.error('Error en Google OAuth:', error);
    return done(error, null);
  }
}));

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// ¡IMPORTANTE! Las rutas de Google Auth ANTES que las otras rutas
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    const token = jwt.sign(
      { 
        userId: req.user.id || req.user.googleId,
        email: req.user.email,
        username: req.user.username,
        role: req.user.role || 'user',
        idEmpresa: req.user.idEmpresa
      },
      process.env.JWT_SECRET || 'jwt-secret-key',
      { expiresIn: '7d' }
    );
    
    const redirectUrl = req.user.isNewUser 
      ? `http://localhost:3000/auth-success?token=${token}&new=true`
      : `http://localhost:3000/auth-success?token=${token}`;
      
    res.redirect(redirectUrl);
  }
);

// Ruta para logout
app.post('/auth/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Error al cerrar sesión' });
    }
    res.json({ message: 'Sesión cerrada exitosamente' });
  });
});

// Middleware para verificar JWT
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'jwt-secret-key');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token inválido' });
  }
};


//------------------------------------------------------------------------------------------------------------------------------------------
//------------------------------------------------------------------------------------------------------------------------------------------


// Crea tablas si no existen
const syncDatabase = async () => {
  try {
    await sequelize.sync({ force: false }); 
    console.log('Tablas sincronizadas correctamente');
  } catch (error) {
    console.error('Error al sincronizar:', error);
  }
};
syncDatabase(); // Llamar antes de iniciar el servidor


// Middleware de seguridad
app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Middleware de parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// Rutas
app.use('/api', routes);

// Health check en la raíz
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Inicializar servidor
async function startServer() {
  try {
    // Probar conexión a la base de datos
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // En desarrollo, sincronizar modelos
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: false });
      console.log('✅ Database synchronized');
    }
    
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 API available at: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Unable to start server:', error);
    // Continuar sin base de datos para desarrollo
    app.listen(PORT, () => {
      console.log(`⚠️  Server started without database on port ${PORT}`);
    });
  }
}

startServer();

// Manejo de cierre graceful
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  try {
    await sequelize.close();
  } catch (error) {
    console.error('Error closing database:', error);
  }
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  try {
    await sequelize.close();
  } catch (error) {
    console.error('Error closing database:', error);
  }
  process.exit(0);
});
