const initUser = require('./entities/user.entity');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();
const secretWord = process.env.JWT_SECRET;

// Función auxiliar para generar JWT actualizado
const generateUpdatedJWT = (user) => {
  const payload = {
    userId: user.id,
    username: user.username,
    role: user.role,
    permissions: user.permissions || [],
    empresaId: user.idEmpresa,
    idEmpresa: user.idEmpresa
  };
  
  return jwt.sign(payload, secretWord, { expiresIn: '24h' });
};

function createUserModel(sequelize) {
  const User = initUser(sequelize);

  // MÉTODOS DE AUTENTICACIÓN Y BÚSQUEDA BÁSICA

  // Método para encontrar usuario por username y validar su contraseña hasheada
  User.findByCredentials = async (username, password) => {
    const user = await User.findOne({
      where: {
        username: username,
        activo: true
      }
    });

    if (!user) return null;

    const isPasswordValid = await bcrypt.compare(password, user.password);
    return isPasswordValid ? user : null;
  };

  // Método para obtener un usuario por ID (sin filtro de empresa, para autenticación)
  User.getUserById = async (id) => {
    return await User.findOne({
      where: {
        id: id,
        activo: true
      }
    });
  };

  // MÉTODOS SEGUROS (siempre filtran por empresa)

  // Método para obtener un usuario por ID y empresa (no seguro)
  User.getUserById = async (id,) => {
    return await User.findOne({
      where: {
        id: id,
        activo: true
      }
    });
  };

  // Método para obtener un usuario por ID y empresa
  User.getUserByIdAndEmpresa = async (id, empresaId) => {
    if (!empresaId) {
      throw new Error('empresaId es requerido');
    }

    return await User.findOne({
      where: {
        id: id,
        idEmpresa: empresaId,
        activo: true
      }
    });
  };

  // Método para obtener usuarios por empresa
  User.getUsers = async () => {
    return await User.findAll({
      where: {
        activo: true
      },
      order: [['username', 'ASC']]
    });
  };

  // Método para obtener usuarios por empresa
  User.getUsersByEmpresa = async (empresaId) => {
    if (!empresaId) {
      throw new Error('empresaId es requerido');
    }

    return await User.findAll({
      where: {
        idEmpresa: empresaId,
        activo: true
      },
      order: [['username', 'ASC']]
    });
  };

  // Método para obtener usuarios por rol y empresa
  User.getUsersByRoleAndEmpresa = async (role, empresaId) => {
    if (!empresaId) {
      throw new Error('empresaId es requerido');
    }

    return await User.findAll({
      where: {
        role: role,
        idEmpresa: empresaId,
        activo: true
      },
      order: [['username', 'ASC']]
    });
  };

  // Método para actualizar un usuario de una empresa específica (SEGURO) - CON JWT ACTUALIZADO
  User.actualizarUsuarioByEmpresa = async (id, empresaId, datosActualizacion) => {
    if (!empresaId) {
      throw new Error('empresaId es requerido');
    }

    // Hashear password si está presente
    if (datosActualizacion.password) {
      const saltRounds = 10;
      datosActualizacion.password = await bcrypt.hash(datosActualizacion.password, saltRounds);
    }

    const [numActualizados] = await User.update(datosActualizacion, {
      where: {
        id: id,
        idEmpresa: empresaId,
        activo: true
      }
    });

    if (numActualizados > 0) {
      const usuarioActualizado = await User.findOne({
        where: {
          id: id,
          idEmpresa: empresaId
        }
      });

      // Generar nuevo JWT con datos actualizados
      const nuevoToken = generateUpdatedJWT(usuarioActualizado);

      return {
        usuario: usuarioActualizado,
        token: nuevoToken
      };
    }

    return null;
  };

  // Método para actualizar usuario confiando solo en el JWT (más simple, menos seguro) - CON JWT ACTUALIZADO
  User.actualizarUsuarioConfiandoJWT = async (id, empresaId, datosActualizacion) => {
    // Hashear password si está presente
    if (datosActualizacion.password) {
      const saltRounds = 10;
      datosActualizacion.password = await bcrypt.hash(datosActualizacion.password, saltRounds);
    }

    // Primero verificamos que el usuario existe y pertenece a la empresa
    const usuarioExistente = await User.findOne({
      where: {
        id: id,
        idEmpresa: empresaId,
        activo: true
      }
    });

    if (!usuarioExistente) {
      return null; // Usuario no encontrado o no pertenece a la empresa
    }

    // Si existe, actualizamos sin más validaciones
    const [numActualizados] = await User.update(datosActualizacion, {
      where: {
        id: id,
        activo: true
      }
    });

    if (numActualizados > 0) {
      const usuarioActualizado = await User.findByPk(id);
      
      // Generar nuevo JWT con datos actualizados
      const nuevoToken = generateUpdatedJWT(usuarioActualizado);

      return {
        usuario: usuarioActualizado,
        token: nuevoToken
      };
    }

    return null;
  };

  // Método para eliminar un usuario de una empresa específica (eliminación lógica)
  User.eliminarUsuarioByEmpresa = async (id, empresaId) => {
    if (!empresaId) {
      throw new Error('empresaId es requerido');
    }

    const [numActualizados] = await User.update({ activo: false }, {
      where: {
        id: id,
        idEmpresa: empresaId
      }
    });

    return numActualizados;
  };

  // MÉTODOS MENOS SEGUROS (para administradores globales o casos especiales)

  // Método para obtener todos los usuarios activos (solo para administradores globales)
  User.getAllUsers = async () => {
    return await User.findAll({
      where: {
        activo: true
      },
      order: [['username', 'ASC']]
    });
  };

  // Método para obtener todos los usuarios (incluyendo inactivos, para admin global)
  User.getAllUsersIncludingInactive = async () => {
    return await User.findAll({
      order: [['username', 'ASC']]
    });
  };

  // Método para actualizar un usuario (sin filtro de empresa, para casos especiales) - CON JWT ACTUALIZADO
  User.actualizarUsuario = async (id, datosActualizacion) => {
    // Hashear password si está presente
    if (datosActualizacion.password) {
      const saltRounds = 10;
      datosActualizacion.password = await bcrypt.hash(datosActualizacion.password, saltRounds);
    }

    const [numActualizados] = await User.update(datosActualizacion, {
      where: {
        id: id,
        activo: true
      }
    });

    if (numActualizados > 0) {
      const usuarioActualizado = await User.findByPk(id);
      
      // Generar nuevo JWT con datos actualizados
      const nuevoToken = generateUpdatedJWT(usuarioActualizado);

      return {
        usuario: usuarioActualizado,
        token: nuevoToken
      };
    }

    return null;
  };

  // Método para eliminar un usuario (eliminación lógica sin filtro de empresa)
  User.eliminarUsuario = async (id) => {
    const [numActualizados] = await User.update({ activo: false }, {
      where: {
        id: id
      }
    });

    return numActualizados;
  };

  // Método para asignar empresa a un usuario (solo para administradores globales) - CON JWT ACTUALIZADO
  User.asignarEmpresa = async (id, idEmpresa) => {
    const [numActualizados] = await User.update({ idEmpresa: idEmpresa }, {
      where: {
        id: id,
        activo: true
      }
    });

    if (numActualizados > 0) {
      const usuarioActualizado = await User.findByPk(id);
      
      // Generar nuevo JWT con datos actualizados
      const nuevoToken = generateUpdatedJWT(usuarioActualizado);

      return {
        usuario: usuarioActualizado,
        token: nuevoToken
      };
    }

    return null;
  };

  // Método para desasignar empresa de un usuario (solo para administradores globales) - CON JWT ACTUALIZADO
  User.desasignarEmpresa = async (id) => {
    const [numActualizados] = await User.update({ idEmpresa: null }, {
      where: {
        id: id,
        activo: true
      }
    });

    if (numActualizados > 0) {
      const usuarioActualizado = await User.findByPk(id);
      
      // Generar nuevo JWT con datos actualizados
      const nuevoToken = generateUpdatedJWT(usuarioActualizado);

      return {
        usuario: usuarioActualizado,
        token: nuevoToken
      };
    }

    return null;
  };

  // MÉTODOS COMUNES

  // Método para crear un nuevo usuario
  User.crearUsuario = async (datosUsuario) => {
    // Validar que idEmpresa esté presente
    if (!datosUsuario.idEmpresa) {
      throw new Error('idEmpresa es requerido');
    }

    // Hashear password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(datosUsuario.password, saltRounds);
    datosUsuario.password = hashedPassword;

    const nuevoUsuario = await User.create(datosUsuario);
    
    // Generar JWT para el nuevo usuario
    const nuevoToken = generateUpdatedJWT(nuevoUsuario);

    return {
      usuario: nuevoUsuario,
      token: nuevoToken
    };
  };

  // Método para crear un usuario sin empresa (para casos especiales)
  User.crearUsuarioSinEmpresa = async (datosUsuario) => {
    // Hashear password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(datosUsuario.password, saltRounds);
    datosUsuario.password = hashedPassword;

    const nuevoUsuario = await User.create(datosUsuario);
    
    // Generar JWT para el nuevo usuario
    const nuevoToken = generateUpdatedJWT(nuevoUsuario);

    return {
      usuario: nuevoUsuario,
      token: nuevoToken
    };
  };

  // Método para verificar si un usuario pertenece a una empresa
  User.perteneceAEmpresa = async (userId, empresaId) => {
    const user = await User.findOne({
      where: {
        id: userId,
        idEmpresa: empresaId,
        activo: true
      }
    });

    return !!user;
  };

  // Método para obtener usuarios de una empresa específica (incluyendo inactivos)
  User.getUsersByEmpresaIncludingInactive = async (empresaId) => {
    if (!empresaId) {
      throw new Error('empresaId es requerido');
    }

    return await User.findAll({
      where: {
        idEmpresa: empresaId
      },
      order: [['username', 'ASC']]
    });
  };

  // MÉTODO NUEVO: Para actualizar el propio perfil del usuario autenticado
  User.actualizarPerfilPropio = async (userId, empresaId, datosActualizacion) => {
    // Validar que el usuario existe y pertenece a la empresa
    const usuarioExistente = await User.findOne({
      where: {
        id: userId,
        idEmpresa: empresaId,
        activo: true
      }
    });

    if (!usuarioExistente) {
      throw new Error('Usuario no encontrado o no autorizado');
    }

    // Hashear password si está presente
    if (datosActualizacion.password) {
      const saltRounds = 10;
      datosActualizacion.password = await bcrypt.hash(datosActualizacion.password, saltRounds);
    }

    // No permitir cambiar ciertos campos críticos en actualización de perfil propio
    delete datosActualizacion.role;
    delete datosActualizacion.permissions;
    delete datosActualizacion.idEmpresa;
    delete datosActualizacion.activo;

    const [numActualizados] = await User.update(datosActualizacion, {
      where: {
        id: userId,
        idEmpresa: empresaId,
        activo: true
      }
    });

    if (numActualizados > 0) {
      const usuarioActualizado = await User.findByPk(userId);
      
      // Generar nuevo JWT con datos actualizados
      const nuevoToken = generateUpdatedJWT(usuarioActualizado);

      return {
        usuario: usuarioActualizado,
        token: nuevoToken
      };
    }

    return null;
  };

  return User;
}

module.exports = createUserModel;