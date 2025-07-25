
const {Empresa} = require('../models/index.js');

class EmpresaController {
    // Solo puede ver empresas donde el usuario autenticado es dueño
    /*async getEmpresas(req, res) {
        try {
            const empresas = await Empresa.getEmpresasByDueño(req.user.userId);
            res.status(200).json(empresas);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }*/

    async getEmpresasByDueño(req, res) {
        try {
            const empresas = await Empresa.getEmpresasByDueño(req.user.userId);
            res.status(200).json(empresas);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    /*async getEmpresaById(req, res) {
        try {
            const { id } = req.params;
            const empresa = await Empresa.getEmpresaByIdByDueño(id, req.user.userId);
            if (!empresa) {
                return res.status(404).json({ message: 'Empresa no encontrada' });
            }
            res.status(200).json(empresa);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }*/

    /*async getEmpresaByIdByDueño(req, res) {
        try {
            const { id } = req.params;
            const empresa = await Empresa.getEmpresaByIdByDueño(id, req.user.userId);
            if (!empresa) {
                return res.status(404).json({ message: 'Empresa no encontrada' });
            }
            res.status(200).json(empresa);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }*/

   async agregarEmpresa(req, res) {
        try {
            const { nombre, activo = true } = req.body;
            
            const datosEmpresa = {
                nombre,
                activo,
                idDueño: req.user.userId //<----------- Supongo que no se está pasando correctamente el userId cuando la cuenta es creada con google
            };

            const nuevaEmpresa = await Empresa.agregarEmpresa(datosEmpresa);
            
            const { User } = require('../models/index.js');
            const jwt = require('jsonwebtoken');
            const dotenv = require('dotenv');
            dotenv.config();
            
            await User.update(
                { idEmpresa: nuevaEmpresa.id },
                { where: { id: req.user.userId } }
            );
            
            const newTokenData = {
                userId: req.user.userId,
                username: req.user.username,
                role: req.user.role,
                permissions: req.user.permissions,
                idEmpresa: nuevaEmpresa.id,
                empresaId: nuevaEmpresa.id
            };
            
            const newToken = jwt.sign(
                newTokenData,
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );
            
            // Establecer el nuevo token como cookie HTTP-Only
            res.cookie('token', newToken, {
                httpOnly: true,      // No accesible desde JavaScript del cliente
                secure: process.env.NODE_ENV === 'production', // Solo HTTPS en producción
                sameSite: 'strict',  // Protección CSRF
                maxAge: 24 * 60 * 60 * 1000 // 24 horas en ms
            });
            
            res.status(201).json({
                message: 'Empresa creada correctamente',
                empresa: nuevaEmpresa,
                token: newToken // También enviamos en JSON para testing en Postman
            });
            
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    /*async actualizarEmpresaByDueño(req, res) {
        try {
            const { id } = req.params;
            
            // Extraer solo los campos permitidos del body, ignorando campos de propiedad
            const { nombre, activo } = req.body;
            
            // Crear objeto con solo los datos que se pueden actualizar
            const datosActualizacion = {};
            if (nombre !== undefined) datosActualizacion.nombre = nombre;
            if (activo !== undefined) datosActualizacion.activo = activo;

            const [numActualizados] = await Empresa.actualizarEmpresaByDueño(id, datosActualizacion, req.user.userId);
            
            if (numActualizados === 0) {
                return res.status(404).json({ message: 'Empresa no encontrada o sin cambios' });
            }
            
            res.status(200).json({ message: 'Empresa actualizada correctamente' });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }*/

    /*async eliminarEmpresaByDueño(req, res) {
        try {
            const { id } = req.params;
            await Empresa.eliminarEmpresaByDueño(id, req.user.userId);
            res.status(200).json({ message: 'Empresa eliminada correctamente' });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }*/

    async generarInvitacion(req, res) {
        try {
            // Solo usar el userId del JWT para buscar la empresa del dueño
            const resultado = await Empresa.generarInvitacion(req.user.userId);
            
            res.status(200).json({
                message: 'Código de invitación generado correctamente',
                tokenInvitacion: resultado.tokenInvitacion,
                empresa: {
                    id: resultado.empresaId,
                    nombre: resultado.empresaNombre
                }
            });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async aceptarInvitacion(req, res) {
            try {
                const { tokenInvitacion } = req.body;
                
                if (!tokenInvitacion) {
                    return res.status(400).json({ message: 'Token de invitación es requerido' });
                }
                
                const empresaInfo = await Empresa.aceptarInvitacion(tokenInvitacion);
                const { User } = require('../models/index.js');
                
                const [numActualizados] = await User.update(
                    { idEmpresa: empresaInfo.empresaId },
                    { where: { id: req.user.userId } }
                );
                
                if (numActualizados === 0) {
                    return res.status(404).json({ message: 'Usuario no encontrado' });
                }
                
                const jwt = require('jsonwebtoken');
                const dotenv = require('dotenv');
                dotenv.config();
                
                const newTokenData = {
                    userId: req.user.userId,
                    username: req.user.username,
                    role: req.user.role,
                    permissions: req.user.permissions,
                    idEmpresa: empresaInfo.empresaId,
                    empresaId: empresaInfo.empresaId
                };
                
                const newToken = jwt.sign(
                    newTokenData,
                    process.env.JWT_SECRET,
                    { expiresIn: '24h' }
                );
                
                // Actualizar la cookie con el nuevo token
                res.cookie('token', newToken, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === 'production',
                    sameSite: 'strict',
                    maxAge: 24 * 60 * 60 * 1000
                });
                
                res.status(200).json({
                    message: 'Invitación aceptada correctamente',
                    empresa: {
                        id: empresaInfo.empresaId,
                        nombre: empresaInfo.empresaNombre
                    },
                    token: newToken // También enviamos en JSON para testing en Postman
                });
                
            } catch (error) {
                res.status(400).json({ message: error.message });
            }
        }

    async abandonarEmpresa(req, res) {
        try {
            const { User } = require('../models/index.js');
            
            // Verificar que el usuario tiene una empresa asignada
            if (!req.user.idEmpresa && !req.user.empresaId) {
                return res.status(400).json({ message: 'El usuario no pertenece a ninguna empresa' });
            }
            
            // Actualizar el usuario para remover la empresa
            const [numActualizados] = await User.update(
                { idEmpresa: null },
                { where: { id: req.user.userId } }
            );
            
            if (numActualizados === 0) {
                return res.status(404).json({ message: 'Usuario no encontrado' });
            }
            
            const jwt = require('jsonwebtoken');
            const dotenv = require('dotenv');
            dotenv.config();
            
            // Crear nuevo token sin empresa
            const newTokenData = {
                userId: req.user.userId,
                username: req.user.username,
                role: req.user.role,
                permissions: req.user.permissions,
                idEmpresa: null,
                empresaId: null
            };
            
            const newToken = jwt.sign(
                newTokenData,
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );
            
            // Actualizar la cookie con el nuevo token
            res.cookie('token', newToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 24 * 60 * 60 * 1000
            });
            
            res.status(200).json({
                message: 'Empresa abandonada correctamente',
                token: newToken // También enviamos en JSON para testing en Postman
            });
            
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

}

module.exports = new EmpresaController();
