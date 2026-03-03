'use strict';

const bcrypt = require('bcrypt');

const DEFAULT_ADMIN_EMAIL = 'admin@lensmanufacturing.com';
const DEFAULT_ADMIN_PASSWORD = 'Admin@123';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // Check if admin already exists
    const [admins] = await queryInterface.sequelize.query(
      `SELECT id FROM admins WHERE email = '${DEFAULT_ADMIN_EMAIL}' LIMIT 1`
    );

    if (admins.length > 0) {
      console.log(`Admin with email ${DEFAULT_ADMIN_EMAIL} already exists, skipping seed.`);
      return;
    }

    const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);

    await queryInterface.bulkInsert('admins', [
      {
        email: DEFAULT_ADMIN_EMAIL,
        passwordHash,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    console.log(`Default admin created with email: ${DEFAULT_ADMIN_EMAIL}`);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('admins', { email: DEFAULT_ADMIN_EMAIL }, {});
  },
};
