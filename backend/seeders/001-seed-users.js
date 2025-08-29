'use strict';
const bcrypt = require('bcrypt');

module.exports = {
  up: async (queryInterface) => {
    const hashedPassword = await bcrypt.hash('1234', 10); // hash the password
    await queryInterface.bulkInsert('users', [
      {
        username: 'admin',
        email: 'admin@demo.com',
        password: hashedPassword, // save the hash
        role: 'admin',
        permissions: JSON.stringify(['read', 'write']),
        active: true
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('users', null, {});
  }
};
