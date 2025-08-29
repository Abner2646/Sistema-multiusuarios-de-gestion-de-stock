'use strict';

module.exports = {
  up: async (queryInterface) => {
    // Create the company
    await queryInterface.bulkInsert('companies', [
      { name: 'Demo Company', ownerId: 1, active: true }
    ]);

    // Update the user with companyId = 1
    await queryInterface.bulkUpdate('users', 
      { companyId: 1 }, // values to update
      { id: 1 }         // conditions WHERE
    );
  },

  down: async (queryInterface) => {
    // Revert: Remove company association from user
    await queryInterface.bulkUpdate('users',
      { companyId: null },
      { id: 1 }
    );
    
    // Delete the company
    await queryInterface.bulkDelete('companies', null, {});
  }
};