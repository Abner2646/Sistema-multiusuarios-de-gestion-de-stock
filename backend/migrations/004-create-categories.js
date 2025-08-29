'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('categories', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.STRING },
      companyId: { type: Sequelize.INTEGER, allowNull: false }
    });
  },
  down: async (queryInterface) => queryInterface.dropTable('categories')
};