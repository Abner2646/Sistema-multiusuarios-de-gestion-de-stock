const { DataTypes, Model } = require('sequelize');

class Empresa extends Model {}

function initEmpresa(sequelize) {
  Empresa.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nombre: {
      type: DataTypes.STRING,
      allowNull: false
    },
    idDueño: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    activo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false
    },
    tokenInvitacion: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Empresa',
    tableName: 'empresas',
    timestamps: false
  });

  return Empresa;
}

module.exports = initEmpresa;