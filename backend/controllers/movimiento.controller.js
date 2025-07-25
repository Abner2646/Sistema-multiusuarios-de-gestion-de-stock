// movimiento.controller.js
const { Movimiento } = require('../models/index.js');

class MovimientoController {
    /**
     * Obtiene todos los movimientos asociados a la empresa del usuario autenticado.
     * @param {object} req - Objeto de solicitud, contiene req.user.empresaId del JWT.
     * @param {object} res - Objeto de respuesta.
     */
    async getMovimientosByEmpresa(req, res) {
        try {
            // Filtra los movimientos por el ID de empresa del JWT
            const movimientos = await Movimiento.getMovimientosByEmpresa(req.user.empresaId);
            res.status(200).json(movimientos);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    /**
     * Obtiene un movimiento específico por ID, asegurándose de que pertenezca a la empresa del usuario autenticado.
     * @param {object} req - Objeto de solicitud, contiene req.params.id y req.user.empresaId.
     * @param {object} res - Objeto de respuesta.
     */
    async getMovimientoByIdByEmpresa(req, res) {
        try {
            const { id } = req.params;
            // Busca el movimiento por ID y lo filtra por el ID de empresa del JWT
            const movimiento = await Movimiento.getMovimientoByIdByEmpresa(id, req.user.empresaId);
            if (!movimiento) {
                return res.status(404).json({ message: 'Movimiento no encontrado' });
            }
            res.status(200).json(movimiento);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    /**
     * Crea un nuevo movimiento de inventario y actualiza el stock del producto,
     * asignando el movimiento a la empresa y usuario del JWT.
     * Ignora idUsuario e idEmpresa si vienen en el body.
     * @param {object} req - Objeto de solicitud, contiene req.body, req.user.userId y req.user.empresaId.
     * @param {object} res - Objeto de respuesta.
     */
    async crearMovimientoConStockByEmpresa(req, res) {
        try {
            // Extraer solo los campos permitidos del body, ignorando idUsuario e idEmpresa
            const { idUsuario, idEmpresa, ...restOfBody } = req.body;
            const datosMovimiento = {
                ...restOfBody,
                idEmpresa: req.user.empresaId, // Siempre usar idEmpresa del JWT
                idUsuario: req.user.userId // Siempre usar idUsuario del JWT
            };

            // Validar que idEmpresa existe en el JWT
            if (!datosMovimiento.idEmpresa) {
                return res.status(400).json({
                    message: 'idEmpresa es requerido y no se encontró en el token del usuario.'
                });
            }

            const nuevoMovimiento = await Movimiento.crearMovimientoConStockByEmpresa(datosMovimiento);
            res.status(201).json(nuevoMovimiento);
        } catch (error) {
            console.error('Error completo:', error);
            res.status(400).json({ message: error.message });
        }
    }

    /**
 * Elimina un movimiento específico por ID, asegurándose de que pertenezca a la empresa del usuario autenticado.
 * Revierte el impacto en el stock del producto asociado.
 * @param {object} req - Objeto de solicitud, contiene req.params.id y req.user.empresaId.
 * @param {object} res - Objeto de respuesta.
 */
async eliminarMovimientoConStockByEmpresa(req, res) {
    try {
        const { id } = req.params;
        
        // Validar que el ID sea un número válido
        if (!id || isNaN(parseInt(id))) {
            return res.status(400).json({ message: 'ID de movimiento inválido' });
        }

        // Eliminar el movimiento y revertir el stock
        const resultado = await Movimiento.eliminarMovimientoConStockByEmpresa(
            parseInt(id), 
            req.user.empresaId
        );
        
        res.status(200).json(resultado);
    } catch (error) {
        console.error('Error completo al eliminar movimiento:', error);
        res.status(400).json({ message: error.message });
    }
}
}

module.exports = new MovimientoController();
