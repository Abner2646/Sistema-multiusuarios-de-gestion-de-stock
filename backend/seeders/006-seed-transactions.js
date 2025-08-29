'use strict';
module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('transactions', [
      { type: 'stockIn', quantity: 10, observations: 'Initial load', productId: 1, userId: 1, companyId: 1 },
      { type: 'stockOut', quantity: 5, observations: 'Sale', productId: 2, userId: 1, companyId: 1 }
    ]);
  },
  down: async (queryInterface) => queryInterface.bulkDelete('transactions', null, {})
};