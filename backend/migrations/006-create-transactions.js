'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('transactions', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      type: { type: Sequelize.ENUM('stockIn', 'stockOut', 'adjustment'), allowNull: false },
      quantity: { type: Sequelize.INTEGER, allowNull: false },
      observations: { type: Sequelize.STRING },
      date: { type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      productId: { type: Sequelize.INTEGER, allowNull: false },
      userId: { type: Sequelize.INTEGER, allowNull: false },
      companyId: { type: Sequelize.INTEGER, allowNull: true }
    });
  },
  down: async (queryInterface) => queryInterface.dropTable('transactions')
};