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
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    companyId: {
      type: DataTypes.INTEGER,
      allowNull: true // The user should be created without an associated company and then assigned
    },
    googleId: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: false,
    hooks: {
    beforeCreate: (user, options) => {
      if (!user.googleId && !user.password) {
        throw new Error('Password is required if you are not a Google user');
      }
    }
  }
  });

  return User;
}

module.exports = initUser;