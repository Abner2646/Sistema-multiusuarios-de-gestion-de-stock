const { DataTypes, Model } = require('sequelize');

class Categoria extends Model {}

function initCategoria(sequelize) {
  Categoria.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nombre: {
      type: DataTypes.STRING,
      allowNull: false
    },
    descripcion: {
      type: DataTypes.STRING
    },
    idEmpresa: {
    type: DataTypes.INTEGER,
    allowNull: false
    }
  }, {
    sequelize,
    modelName: 'Categoria',
    tableName: 'categorias',
    timestamps: false
  });

  return Categoria;
}

module.exports = initCategoria;
