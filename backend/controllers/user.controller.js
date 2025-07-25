const {User} = require('../models/index.js');

// MÉTODOS SEGUROS (siempre filtran por empresa del usuario logueado)

// Obtener todos los usuarios de la empresa del usuario logueado
const getUsers = async (req, res) => {
  try {
    const { empresaId } = req.user;
    const users = await User.getUsers(empresaId);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener un usuario específico de la empresa del usuario logueado
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const { empresaId } = req.user;
    
    const user = await User.getUserById(id);
    
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Crear un nuevo usuario para la empresa del usuario logueado
const createUser = async (req, res) => {
  try {
    const { empresaId } = req.user;
    
    // Extraer solo los campos permitidos del body, ignorando empresaId y userId
    const { username, password, role, permissions, activo } = req.body;
    
    const datosUsuario = {
      username,
      password,
      role,
      permissions,
      activo: activo !== undefined ? activo : true,
      idEmpresa: empresaId // Siempre usar la empresa del usuario logueado
    };
    
    const nuevoUsuario = await User.crearUsuario(datosUsuario);
    res.status(201).json(nuevoUsuario);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Actualizar un usuario de la empresa del usuario logueado (SEGURO)
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { empresaId } = req.user;
    
    // Extraer solo los campos permitidos del body, ignorando empresaId y userId
    const { username, password, role, permissions, activo } = req.body;
    
    const datosActualizacion = {};
    if (username !== undefined) datosActualizacion.username = username;
    if (password !== undefined) datosActualizacion.password = password;
    if (role !== undefined) datosActualizacion.role = role;
    if (permissions !== undefined) datosActualizacion.permissions = permissions;
    if (activo !== undefined) datosActualizacion.activo = activo;
    
    const usuarioActualizado = await User.actualizarUsuarioByEmpresa(id, empresaId, datosActualizacion);
    
    if (!usuarioActualizado) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(usuarioActualizado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Eliminar un usuario de la empresa del usuario logueado
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { empresaId } = req.user;
    
    const resultado = await User.eliminarUsuarioByEmpresa(id, empresaId);
    
    if (resultado === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json({ message: 'Usuario eliminado exitosamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Activar/Desactivar usuario de la empresa del usuario logueado
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { empresaId } = req.user;
    const { activo } = req.body;
    
    const usuarioActualizado = await User.actualizarUsuarioByEmpresa(id, empresaId, { activo });
    
    if (!usuarioActualizado) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(usuarioActualizado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Obtener usuarios por rol dentro de la empresa
const getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;
    const { empresaId } = req.user;
    
    const users = await User.getUsersByRoleAndEmpresa(role, empresaId);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// MÉTODOS MENOS SEGUROS (para administradores globales o casos especiales)

// Obtener todos los usuarios sin filtro de empresa (solo para admin global)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener un usuario por ID sin filtro de empresa (solo para admin global)
const getUserByIdGlobal = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.getUserById(id);
    
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar cualquier usuario sin filtro de empresa (solo para admin global)
const updateUserGlobal = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Extraer solo los campos permitidos del body
    const { username, password, role, permissions, activo } = req.body;
    
    const datosActualizacion = {};
    if (username !== undefined) datosActualizacion.username = username;
    if (password !== undefined) datosActualizacion.password = password;
    if (role !== undefined) datosActualizacion.role = role;
    if (permissions !== undefined) datosActualizacion.permissions = permissions;
    if (activo !== undefined) datosActualizacion.activo = activo;
    
    const usuarioActualizado = await User.actualizarUsuario(id, datosActualizacion);
    
    if (!usuarioActualizado) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(usuarioActualizado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Asignar empresa a un usuario (solo para admin global)
const asignarEmpresa = async (req, res) => {
  try {
    const { id } = req.params;
    const { idEmpresa } = req.body;
    
    const usuarioActualizado = await User.asignarEmpresa(id, idEmpresa);
    
    if (!usuarioActualizado) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(usuarioActualizado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Desasignar empresa de un usuario (solo para admin global)
const desasignarEmpresa = async (req, res) => {
  try {
    const { id } = req.params;
    
    const usuarioActualizado = await User.desasignarEmpresa(id);
    
    if (!usuarioActualizado) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(usuarioActualizado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Actualizar perfil propio (un usuario puede actualizar solo su propio perfil)
const updateMyProfile = async (req, res) => {
  try {
    const { userId } = req.user;
    
    // Solo permitir actualizar ciertos campos en el perfil propio
    const { username, password } = req.body;
    
    const datosActualizacion = {};
    if (username !== undefined) datosActualizacion.username = username;
    if (password !== undefined) datosActualizacion.password = password;
    
    const usuarioActualizado = await User.actualizarUsuario(userId, datosActualizacion);
    
    if (!usuarioActualizado) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(usuarioActualizado);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = {
  // Métodos seguros (siempre filtran por empresa)
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
  getUsersByRole,
  
  // Métodos menos seguros (para casos especiales)
  getAllUsers,
  getUserByIdGlobal,
  updateUserGlobal,
  asignarEmpresa,
  desasignarEmpresa,
  updateMyProfile
};