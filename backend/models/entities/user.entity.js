const { DataTypes, Model } = require('sequelize');

class User extends Model {}

function initUser(sequelize) {
  User.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    password: {
      type: DataTypes.STRING,
      allowNull: true
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'user'
    },
    permissions: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: ['read']
    },
    activo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    idEmpresa: {
      type: DataTypes.INTEGER,
      allowNull: true // El usuario debería crearse sin empresa asociada y después se le asigna
    },
    googleId: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'usuarios',
    timestamps: false,
    hooks: {
    beforeCreate: (user, options) => {
      if (!user.googleId && !user.password) {
        throw new Error('La contraseña es obligatoria si no es un usuario de Google');
      }
    }
  }
  });

  return User;
}

module.exports = initUser;