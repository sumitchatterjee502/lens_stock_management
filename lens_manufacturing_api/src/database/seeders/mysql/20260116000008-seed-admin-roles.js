'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // Get super_admin role ID
    const [roles] = await queryInterface.sequelize.query(
      `SELECT id FROM roles WHERE name = 'super_admin' LIMIT 1`
    );

    if (roles.length === 0) {
      console.log('Super admin role not found, skipping admin role assignment.');
      return;
    }

    const superAdminRoleId = roles[0].id;

    // Get default admin user
    const [admins] = await queryInterface.sequelize.query(
      `SELECT id FROM admins WHERE email = 'admin@lensmanufacturing.com' LIMIT 1`
    );

    if (admins.length === 0) {
      console.log('Default admin not found, skipping role assignment.');
      return;
    }

    const adminId = admins[0].id;

    // Check if mapping already exists
    const [existing] = await queryInterface.sequelize.query(
      `SELECT id FROM admin_roles WHERE adminId = ${adminId} AND roleId = ${superAdminRoleId} LIMIT 1`
    );

    if (existing.length === 0) {
      await queryInterface.bulkInsert('admin_roles', [{
        adminId,
        roleId: superAdminRoleId,
        createdAt: new Date(),
        updatedAt: new Date(),
      }]);
      console.log('Assigned super_admin role to default admin.');
    } else {
      console.log('Default admin already has super_admin role.');
    }
  },

  async down(queryInterface) {
    const [admins] = await queryInterface.sequelize.query(
      `SELECT id FROM admins WHERE email = 'admin@lensmanufacturing.com' LIMIT 1`
    );

    if (admins.length > 0) {
      await queryInterface.bulkDelete('admin_roles', { adminId: admins[0].id });
    }
  },
};
