'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // Get role IDs
    const [roles] = await queryInterface.sequelize.query(
      `SELECT id, name FROM roles WHERE name IN ('super_admin', 'admin', 'sub_admin')`
    );

    // Get all permission IDs
    const [permissions] = await queryInterface.sequelize.query(
      `SELECT id, name FROM permissions`
    );

    const roleMap = {};
    roles.forEach((r) => (roleMap[r.name] = r.id));

    const permMap = {};
    permissions.forEach((p) => (permMap[p.name] = p.id));

    // Define role-permission mappings
    const rolePermissions = {
      // Super admin gets all permissions
      super_admin: Object.keys(permMap),

      // Admin gets most permissions except role/permission management
      admin: [
        'admin:read',
        'admin:update',
        'role:read',
        'permission:read',
        'dashboard:view',
        'settings:read',
        'settings:update',
      ],

      // Sub admin gets limited permissions
      sub_admin: [
        'dashboard:view',
        'settings:read',
      ],
    };

    for (const [roleName, permNames] of Object.entries(rolePermissions)) {
      const roleId = roleMap[roleName];
      if (!roleId) {
        console.log(`Role '${roleName}' not found, skipping.`);
        continue;
      }

      for (const permName of permNames) {
        const permissionId = permMap[permName];
        if (!permissionId) {
          console.log(`Permission '${permName}' not found, skipping.`);
          continue;
        }

        // Check if mapping already exists
        const [existing] = await queryInterface.sequelize.query(
          `SELECT id FROM role_permissions WHERE roleId = ${roleId} AND permissionId = ${permissionId} LIMIT 1`
        );

        if (existing.length === 0) {
          await queryInterface.bulkInsert('role_permissions', [{
            roleId,
            permissionId,
            createdAt: new Date(),
            updatedAt: new Date(),
          }]);
        }
      }
      console.log(`Assigned permissions to role '${roleName}'.`);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('role_permissions', null, {});
  },
};
