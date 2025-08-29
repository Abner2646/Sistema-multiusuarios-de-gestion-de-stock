'use strict';
module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert('products', [
      { name: 'Mouse', description: 'Mouse USB', purchasePrice: 100, salePrice: 150, stock: 50, categoryId: 1, active: true, companyId: 1 },
      { name: 'Cookies', description: 'Package 100g', purchasePrice: 30, salePrice: 50, stock: 200, categoryId: 2, active: true, companyId: 1 }
    ]);
  },
  down: async (queryInterface) => queryInterface.bulkDelete('products', null, {})
};