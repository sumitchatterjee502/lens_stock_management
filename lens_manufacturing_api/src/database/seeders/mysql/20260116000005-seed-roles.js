'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const roles = [
      {
        name: 'super_admin',
        description: 'Super Administrator with full access',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'admin',
        description: 'Administrator with limited access',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: 'sub_admin',
        description: 'Sub Administrator with restricted access',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    for (const role of roles) {
      const [existing] = await queryInterface.sequelize.query(
        `SELECT id FROM roles WHERE name = '${role.name}' LIMIT 1`
      );
      if (existing.length === 0) {
        await queryInterface.bulkInsert('roles', [role]);
        console.log(`Role '${role.name}' created.`);
      } else {
        console.log(`Role '${role.name}' already exists, skipping.`);
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('roles', {
      name: ['super_admin', 'admin', 'sub_admin'],
    });
  },
};
