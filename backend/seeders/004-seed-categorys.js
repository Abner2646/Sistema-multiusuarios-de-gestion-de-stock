'use strict';
module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('categories', [
      { name: 'Electronics', description: 'Technology', companyId: 1 },
      { name: 'Food', description: 'Food and drink', companyId: 1 }
    ]);
  },
  down: async (queryInterface) => queryInterface.bulkDelete('categories', null, {})
};