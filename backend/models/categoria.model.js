// backend/models/categoria.model.js
const initCategoria = require('./entities/categoria.entity.js');

function createCategoriaModel(sequelize) {
  const Categoria = initCategoria(sequelize);

  // Método para obtener todas las categorias filtradas por empresa
  Categoria.getCategoriasByEmpresa = async (empresaId) => {
    // Validar que empresaId existe
    if (!empresaId) {
      throw new Error('empresaId es requerido');
    }

    return await Categoria.findAll({
      where: {
        idEmpresa: empresaId
      },
      order: [['nombre', 'ASC']]
    });
  };

  // Método para obtener una categoria por ID filtrada por empresa
  Categoria.getCategoriaByIdByEmpresa = async (id, empresaId) => {
    return await Categoria.findOne({
      where: {
        id: id,
        idEmpresa: empresaId
      }
    });
  };

  // Método para agregar una nueva categoria
  Categoria.agregarCategoria = async (datosCategoria) => {
    return await Categoria.create(datosCategoria);
  };

  // Método para actualizar una categoria filtrada por empresa
  Categoria.actualizarCategoriaByEmpresa = async (id, datosActualizacion, empresaId) => {
    const [numActualizados] = await Categoria.update(datosActualizacion, {
      where: {
        id: id,
        idEmpresa: empresaId
      }
    });

    // Retornar el número de filas actualizadas y la categoria actualizada
    if (numActualizados > 0) {
      const categoriaActualizada = await Categoria.findOne({
        where: {
          id: id,
          idEmpresa: empresaId
        }
      });
      return [numActualizados, categoriaActualizada];
    }

    return [0, null];
  };

  // Método para eliminar una categoria filtrada por empresa
  Categoria.eliminarCategoriaByEmpresa = async (id, empresaId) => {
    const resultado = await Categoria.destroy({
      where: {
        id: id,
        idEmpresa: empresaId
      }
    });

    if (resultado === 0) {
      throw new Error('Categoria no encontrada o no autorizada');
    }

    return { mensaje: 'Categoria eliminada correctamente' };
  };

  return Categoria;
}

module.exports = createCategoriaModel;