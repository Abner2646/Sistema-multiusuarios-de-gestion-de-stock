'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('products', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      name: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.STRING },
      purchasePrice: { type: Sequelize.DECIMAL(10,2), allowNull: false },
      salePrice: { type: Sequelize.DECIMAL(10,2), allowNull: false },
      stock: { type: Sequelize.INTEGER, defaultValue: 0 },
      categoryId: { type: Sequelize.INTEGER, allowNull: true },
      active: { type: Sequelize.BOOLEAN, defaultValue: true },
      companyId: { type: Sequelize.INTEGER, allowNull: false }
    });
  },
  down: async (queryInterface) => queryInterface.dropTable('products')
};