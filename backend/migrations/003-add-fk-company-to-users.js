'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addConstraint('users', {
      fields: ['companyId'],
      type: 'foreign key',
      name: 'k_users_company',
      references: {
        table: 'companies',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });
  },
  down: async (queryInterface) => {
    await queryInterface.removeConstraint('users', 'fk_users_company');
  }
};