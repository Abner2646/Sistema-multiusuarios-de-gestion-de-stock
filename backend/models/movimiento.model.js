// movimiento.model.js
const initMovimiento = require('./entities/movimiento.entity.js');

// Nota: Se asume que el modelo 'Producto' está disponible a través de require('./index')
// y que tiene métodos como findOne y update que permiten filtrar por id y idEmpresa.

function createMovimientoModel(sequelize) {
    const Movimiento = initMovimiento(sequelize);

    /**
     * Obtiene todos los movimientos de inventario asociados a una empresa específica.
     * @param {number} idEmpresa - El ID de la empresa.
     * @returns {Promise<Array<object>>} Una promesa que resuelve con una lista de movimientos.
     * @throws {Error} Si idEmpresa no es proporcionado.
     */
    Movimiento.getMovimientosByEmpresa = async (idEmpresa) => { //<-------------- SE QUEDA
        if (!idEmpresa) {
            throw new Error('idEmpresa es requerido');
        }
        return await Movimiento.findAll({
            where: {
                idEmpresa: idEmpresa
            },
            order: [['fecha', 'DESC']] // Ordenar por fecha más reciente
        });
    };

    /**
     * Obtiene un movimiento de inventario por su ID, filtrado por la empresa a la que pertenece.
     * @param {number} id - El ID del movimiento.
     * @param {number} idEmpresa - El ID de la empresa a la que pertenece el movimiento.
     * @returns {Promise<object|null>} Una promesa que resuelve con el movimiento encontrado o null.
     */
    Movimiento.getMovimientoByIdByEmpresa = async (id, idEmpresa) => { //<--------------SE QUEDA
        return await Movimiento.findOne({
            where: {
                id: id,
                idEmpresa: idEmpresa
            }
        });
    };

    /**
     * Crea un nuevo movimiento de inventario y actualiza el stock del producto asociado.
     * Asegura que el producto pertenezca a la empresa especificada en el movimiento.
     * @param {object} datosMovimiento - Objeto con los datos del movimiento (tipo, cantidad, idProducto, idUsuario, idEmpresa).
     * @returns {Promise<object>} Una promesa que resuelve con el movimiento creado.
     * @throws {Error} Si el producto no es encontrado, el stock es insuficiente o el tipo de movimiento es inválido.
     */
    Movimiento.crearMovimientoConStockByEmpresa = async (datosMovimiento) => { //<---------------------SE QUEDA
    const transaction = await sequelize.transaction();

    try {
        const { Producto } = require('./index');

        // Buscar el producto, asegurándose de que pertenezca a la empresa
        const producto = await Producto.findOne({
            where: {
                id: datosMovimiento.idProducto,
                idEmpresa: datosMovimiento.idEmpresa // Filtra por idEmpresa
            },
            transaction
        });

        if (!producto) {
            throw new Error('Producto no encontrado o no pertenece a la empresa especificada.');
        }

        let nuevoStock = producto.stock;

        switch (datosMovimiento.tipo) {
            case 'entrada':
                nuevoStock += datosMovimiento.cantidad;
                break;
            case 'salida':
                if (producto.stock < datosMovimiento.cantidad) {
                    throw new Error('Stock insuficiente para esta salida');
                }
                nuevoStock -= datosMovimiento.cantidad;
                break;
            case 'ajuste':
                nuevoStock = datosMovimiento.cantidad;
                break;
            default:
                throw new Error('Tipo de movimiento no válido');
        }

        // DEBUG - Datos antes del update
        console.log('DEBUG - Datos antes del update:', {
            productoId: producto.id,
            stockActual: producto.stock,
            nuevoStock: nuevoStock,
            idEmpresa: datosMovimiento.idEmpresa,
            tipo: datosMovimiento.tipo,
            cantidad: datosMovimiento.cantidad
        });

        // Actualizar el stock del producto, asegurándose de que pertenezca a la empresa
        const [numActualizados] = await Producto.update(
            { stock: nuevoStock },
            {
                where: {
                    id: datosMovimiento.idProducto,
                    idEmpresa: datosMovimiento.idEmpresa // Filtra por idEmpresa
                },
                transaction
            }
        );

        // DEBUG - Resultado del update
        console.log('DEBUG - Resultado del update:', {
            numActualizados,
            condicionesWhere: {
                id: datosMovimiento.idProducto,
                idEmpresa: datosMovimiento.idEmpresa
            }
        });

        // DEBUG - Verificar el stock después del update
        const productoActualizado = await Producto.findByPk(datosMovimiento.idProducto, { transaction });
        console.log('DEBUG - Stock después del update:', {
            stockAnterior: producto.stock,
            stockEsperado: nuevoStock,
            stockReal: productoActualizado?.stock,
            coincide: productoActualizado?.stock === nuevoStock
        });

        if (numActualizados === 0) {
            console.log('DEBUG - ERROR: No se actualizó ningún registro');
            console.log('DEBUG - Verificando si el producto aún existe:', {
                productExists: !!productoActualizado,
                productIdEmpresa: productoActualizado?.idEmpresa,
                expectedIdEmpresa: datosMovimiento.idEmpresa
            });
            throw new Error('No se pudo actualizar el stock del producto o no tienes permisos.');
        }

        const movimiento = await Movimiento.create(datosMovimiento, { transaction });

        console.log('DEBUG - Movimiento creado exitosamente:', {
            movimientoId: movimiento.id,
            tipo: movimiento.tipo,
            cantidad: movimiento.cantidad
        });

        await transaction.commit();
        
        console.log('DEBUG - Transacción completada exitosamente');
        
        return movimiento;
    } catch (error) {
        console.log('DEBUG - Error ocurrido, haciendo rollback:', error.message);
        await transaction.rollback();
        throw error;
    }
};

/**
 * Elimina un movimiento de inventario y revierte el impacto en el stock del producto.
 * Asegura que el movimiento y producto pertenezcan a la empresa especificada.
 * @param {number} id - El ID del movimiento a eliminar.
 * @param {number} idEmpresa - El ID de la empresa.
 * @returns {Promise<object>} Una promesa que resuelve con información del movimiento eliminado.
 * @throws {Error} Si el movimiento no es encontrado o no pertenece a la empresa.
 */
Movimiento.eliminarMovimientoConStockByEmpresa = async (id, idEmpresa) => {
    const transaction = await sequelize.transaction();

    try {
        const { Producto } = require('./index');

        // Buscar el movimiento, asegurándose de que pertenezca a la empresa
        const movimiento = await Movimiento.findOne({
            where: {
                id: id,
                idEmpresa: idEmpresa
            },
            transaction
        });

        if (!movimiento) {
            throw new Error('Movimiento no encontrado o no pertenece a la empresa especificada.');
        }

        // Buscar el producto asociado al movimiento
        const producto = await Producto.findOne({
            where: {
                id: movimiento.idProducto,
                idEmpresa: idEmpresa
            },
            transaction
        });

        if (!producto) {
            throw new Error('Producto asociado no encontrado o no pertenece a la empresa especificada.');
        }

        // Calcular el nuevo stock revirtiendo el movimiento
        let nuevoStock = producto.stock;

        switch (movimiento.tipo) {
            case 'entrada':
                // Si fue una entrada, restar la cantidad para revertir
                nuevoStock -= movimiento.cantidad;
                break;
            case 'salida':
                // Si fue una salida, sumar la cantidad para revertir
                nuevoStock += movimiento.cantidad;
                break;
            case 'ajuste':
                throw new Error('No se puede eliminar un movimiento de ajuste. Los ajustes modifican el stock directamente y no pueden ser revertidos automáticamente.');
            default:
                throw new Error('Tipo de movimiento no válido para eliminación');
        }

        // Validar que el stock resultante no sea negativo
        if (nuevoStock < 0) {
            throw new Error('No se puede eliminar el movimiento: resultaría en stock negativo');
        }

        // DEBUG - Datos antes del update
        console.log('DEBUG - Eliminación de movimiento - Datos antes del update:', {
            movimientoId: movimiento.id,
            productoId: producto.id,
            stockActual: producto.stock,
            nuevoStock: nuevoStock,
            tipoMovimiento: movimiento.tipo,
            cantidadMovimiento: movimiento.cantidad,
            idEmpresa: idEmpresa
        });

        // Actualizar el stock del producto
        const [numActualizados] = await Producto.update(
            { stock: nuevoStock },
            {
                where: {
                    id: movimiento.idProducto,
                    idEmpresa: idEmpresa
                },
                transaction
            }
        );

        // DEBUG - Resultado del update
        console.log('DEBUG - Eliminación de movimiento - Resultado del update:', {
            numActualizados,
            condicionesWhere: {
                id: movimiento.idProducto,
                idEmpresa: idEmpresa
            }
        });

        if (numActualizados === 0) {
            console.log('DEBUG - ERROR: No se actualizó ningún registro al eliminar movimiento');
            throw new Error('No se pudo actualizar el stock del producto o no tienes permisos.');
        }

        // Eliminar el movimiento
        const numEliminados = await Movimiento.destroy({
            where: {
                id: id,
                idEmpresa: idEmpresa
            },
            transaction
        });

        if (numEliminados === 0) {
            throw new Error('No se pudo eliminar el movimiento o no tienes permisos.');
        }

        // DEBUG - Verificar el stock después del update
        const productoActualizado = await Producto.findByPk(movimiento.idProducto, { transaction });
        console.log('DEBUG - Eliminación de movimiento - Stock después del update:', {
            stockAnterior: producto.stock,
            stockEsperado: nuevoStock,
            stockReal: productoActualizado?.stock,
            coincide: productoActualizado?.stock === nuevoStock
        });

        await transaction.commit();

        console.log('DEBUG - Movimiento eliminado exitosamente:', {
            movimientoId: movimiento.id,
            tipo: movimiento.tipo,
            cantidad: movimiento.cantidad,
            stockFinal: nuevoStock
        });

        console.log('DEBUG - Transacción de eliminación completada exitosamente');

        return {
            mensaje: 'Movimiento eliminado exitosamente',
            movimientoEliminado: {
                id: movimiento.id,
                tipo: movimiento.tipo,
                cantidad: movimiento.cantidad,
                idProducto: movimiento.idProducto
            },
            stockAnterior: producto.stock,
            stockActual: nuevoStock
        };

    } catch (error) {
        console.log('DEBUG - Error en eliminación de movimiento, haciendo rollback:', error.message);
        await transaction.rollback();
        throw error;
    }
};
    return Movimiento;
}

module.exports = createMovimientoModel;
