const initProducto = require('./entities/producto.entity');

function createProductoModel(sequelize) {
    const Producto = initProducto(sequelize);

    // Método para obtener todos los productos filtrados por empresa
    Producto.getProductosByEmpresa = async (empresaId) => {
        // Validar que empresaId existe
        if (!empresaId) {
            throw new Error('empresaId es requerido');
        }

        return await Producto.findAll({
            where: {
                activo: true,
                idEmpresa: empresaId // Filtrado por idEmpresa
            },
            order: [['nombre', 'ASC']]
        });
    };

    // Método para obtener un producto por ID filtrado por empresa
    Producto.getProductoByIdByEmpresa = async (id, empresaId) => {
        // Validar que empresaId existe
        if (!empresaId) {
            throw new Error('empresaId es requerido');
        }

        return await Producto.findOne({
            where: {
                id: id,
                idEmpresa: empresaId, // Filtrado por idEmpresa
                activo: true
            }
        });
    };

    // Método para agregar un nuevo producto
    Producto.agregarProducto = async (datosProducto) => {
        // Asegurarse de que idEmpresa se asigne correctamente desde el controlador
        // y no se permita sobrescribir desde datosProducto si ya viniera
        if (!datosProducto.idEmpresa) {
            throw new Error('idEmpresa es requerido para agregar un producto');
        }
        return await Producto.create(datosProducto);
    };

    // Método para actualizar un producto filtrado por empresa
    Producto.actualizarProductoByEmpresa = async (id, datosActualizacion, empresaId) => {
        // Validar que empresaId existe
        if (!empresaId) {
            throw new Error('empresaId es requerido');
        }

        // Se eliminan campos de propiedad/pertenencia que no deben ser actualizados desde el body
        delete datosActualizacion.idEmpresa;
        delete datosActualizacion.idUsuario; // Si existiera en el body, se ignora

        const [numActualizados] = await Producto.update(datosActualizacion, {
            where: {
                id: id,
                idEmpresa: empresaId // Filtrado por idEmpresa
            }
        });

        // Retornar el número de filas actualizadas y el producto actualizado
        if (numActualizados > 0) {
            const productoActualizado = await Producto.findOne({
                where: {
                    id: id,
                    idEmpresa: empresaId // Asegurarse de obtener el producto correcto
                }
            });
            return [numActualizados, productoActualizado];
        }

        return [0, null];
    };

    // Método para eliminar (desactivar) un producto filtrado por empresa
    Producto.eliminarProductoByEmpresa = async (id, empresaId) => {
        // Validar que empresaId existe
        if (!empresaId) {
            throw new Error('empresaId es requerido');
        }

        const resultado = await Producto.update({ activo: false }, {
            where: {
                id: id,
                idEmpresa: empresaId // Filtrado por idEmpresa
            }
        });

        if (resultado[0] === 0) {
            throw new Error('Producto no encontrado o ya inactivo');
        }

        return { mensaje: 'Producto eliminado correctamente' };
    };

    return Producto;
}

module.exports = createProductoModel;
