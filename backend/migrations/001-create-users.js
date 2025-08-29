'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('users', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      username: { type: Sequelize.STRING, allowNull: false, unique: true },
      email: { type: Sequelize.STRING, allowNull: false, unique: true },
      password: { type: Sequelize.STRING },
      role: { type: Sequelize.STRING, allowNull: false, defaultValue: 'user' },
      permissions: { type: Sequelize.JSON, allowNull: false, defaultValue: ['read'] },
      active: { type: Sequelize.BOOLEAN, defaultValue: true },
      companyId: { type: Sequelize.INTEGER, allowNull: true },
      googleId: { type: Sequelize.STRING, allowNull: true, unique: true }
    });
  },
  down: async (queryInterface) => queryInterface.dropTable('users')
};