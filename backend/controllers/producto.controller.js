const {Producto} = require('../models/index.js');

class ProductoController {
    // Método para obtener todos los productos filtrados por empresa
    async getProductosByEmpresa(req, res) {
        try {
            // Se utiliza req.user.empresaId para filtrar los productos
            const productos = await Producto.getProductosByEmpresa(req.user.empresaId);
            res.status(200).json(productos);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Método para obtener un producto por ID filtrado por empresa
    async getProductoByIdByEmpresa(req, res) {
        try {
            const { id } = req.params;
            // Se utiliza req.user.empresaId para filtrar el producto
            const producto = await Producto.getProductoByIdByEmpresa(id, req.user.empresaId);
            if (!producto) {
                return res.status(404).json({ message: 'Producto no encontrado' });
            }
            res.status(200).json(producto);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Método para agregar un nuevo producto
    async agregarProducto(req, res) {
        try {
            // Se extraen solo los campos permitidos del cuerpo de la solicitud
            const { nombre, descripcion, precioCompra, precioVenta, stock, activo, idCategoria } = req.body;
            // Se construye el objeto de datos del producto, asignando idEmpresa desde req.user.empresaId
            const datosProducto = {
                nombre,
                descripcion,
                precioCompra,
                precioVenta,
                stock,
                activo,
                idCategoria,
                idEmpresa: req.user.empresaId // Asignación de la empresa propietaria desde el JWT del usuario
                //idUsuario: req.user.userId // Asignación del usuario propietario desde el JWT del usuario
            };
            const nuevoProducto = await Producto.agregarProducto(datosProducto);
            res.status(201).json(nuevoProducto);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Método para actualizar un producto filtrado por empresa
    async actualizarProductoByEmpresa(req, res) {
        try {
            const { id } = req.params;
            // Se extraen solo los campos permitidos del cuerpo de la solicitud para la actualización
            const { nombre, descripcion, precioCompra, precioVenta, stock, activo, idCategoria } = req.body;
            const datosActualizacion = {
                nombre,
                descripcion,
                precioCompra,
                precioVenta,
                stock,
                activo,
                idCategoria
            };
            // Se utiliza req.user.empresaId para filtrar el producto a actualizar
            const [actualizados, productoActualizado] = await Producto.actualizarProductoByEmpresa(
                id,
                datosActualizacion,
                req.user.empresaId
            );
            if (actualizados === 0) {
                return res.status(404).json({ message: 'Producto no encontrado o sin cambios' });
            }
            res.status(200).json({
                message: 'Producto actualizado correctamente',
                producto: productoActualizado
            });
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }

    // Método para eliminar (desactivar) un producto filtrado por empresa
    async eliminarProductoByEmpresa(req, res) {
        try {
            const { id } = req.params;
            // Se utiliza req.user.empresaId para filtrar el producto a eliminar
            const resultado = await Producto.eliminarProductoByEmpresa(id, req.user.empresaId);
            res.status(200).json(resultado);
        } catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
}

module.exports = new ProductoController();
