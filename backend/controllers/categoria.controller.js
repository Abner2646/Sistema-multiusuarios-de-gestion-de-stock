const {Categoria} = require('../models/index.js');

class CategoriaController {
    async getCategoriasByEmpresa(req, res) {
        try {
            const categorias = await Categoria.getCategoriasByEmpresa(req.user.empresaId);
            res.status(200).json(categorias);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async getCategoriaByIdByEmpresa(req, res) {
        try {
            const { id } = req.params;
            const categoria = await Categoria.getCategoriaByIdByEmpresa(id, req.user.empresaId);
            if (!categoria) {
                return res.status(404).json({ message: 'Categoria no encontrada' });
            }
            res.status(200).json(categoria);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

        async agregarCategoria(req, res) {
        try {
            console.log('DEBUG********************************************************')
            console.log('req.user:', req.user); // Para debuggear
            console.log('DEBUG********************************************************')
            
            const { empresaId, idEmpresa, userId, idUsuario, ...datosCategoria } = req.body;
            
            const categoriaConEmpresa = {
                ...datosCategoria,
                idEmpresa: req.user.idEmpresa || req.user.empresaId  // Cambio aquí
            };

            console.log('categoriaConEmpresa:', categoriaConEmpresa); // Para verificar
            
            const nuevaCategoria = await Categoria.agregarCategoria(categoriaConEmpresa);
            res.status(201).json(nuevaCategoria);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async actualizarCategoriaByIdByEmpresa(req, res) {
        try {
            const { id } = req.params;
            
            // Filtrar campos de propiedad/pertenencia del body
            const { empresaId, idEmpresa, userId, idUsuario, ...datosActualizacion } = req.body;
            
            const [actualizados] = await Categoria.actualizarCategoriaByEmpresa(id, datosActualizacion, req.user.empresaId);
            if (actualizados === 0) {
                return res.status(404).json({ message: 'Categoria no encontrada o sin cambios' });
            }
            res.status(200).json({ message: 'Categoria actualizada correctamente' });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    async eliminarCategoriaByIdByEmpresa(req, res) {
        try {
            const { id } = req.params;
            const eliminados = await Categoria.eliminarCategoriaByEmpresa(id, req.user.empresaId);
            res.status(200).json({ message: 'Categoria eliminada correctamente' });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
}

module.exports = new CategoriaController();