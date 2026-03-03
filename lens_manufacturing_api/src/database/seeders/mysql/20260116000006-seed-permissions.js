'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const permissions = [
      // Admin management
      { name: 'admin:create', module: 'admin', action: 'create', description: 'Create admin users' },
      { name: 'admin:read', module: 'admin', action: 'read', description: 'View admin users' },
      { name: 'admin:update', module: 'admin', action: 'update', description: 'Update admin users' },
      { name: 'admin:delete', module: 'admin', action: 'delete', description: 'Delete admin users' },

      // Role management
      { name: 'role:create', module: 'role', action: 'create', description: 'Create roles' },
      { name: 'role:read', module: 'role', action: 'read', description: 'View roles' },
      { name: 'role:update', module: 'role', action: 'update', description: 'Update roles' },
      { name: 'role:delete', module: 'role', action: 'delete', description: 'Delete roles' },

      // Permission management
      { name: 'permission:read', module: 'permission', action: 'read', description: 'View permissions' },
      { name: 'permission:assign', module: 'permission', action: 'assign', description: 'Assign permissions to roles' },

      // Dashboard
      { name: 'dashboard:view', module: 'dashboard', action: 'view', description: 'View dashboard' },

      // Settings
      { name: 'settings:read', module: 'settings', action: 'read', description: 'View settings' },
      { name: 'settings:update', module: 'settings', action: 'update', description: 'Update settings' },
    ];

    for (const perm of permissions) {
      const [existing] = await queryInterface.sequelize.query(
        `SELECT id FROM permissions WHERE name = '${perm.name}' LIMIT 1`
      );
      if (existing.length === 0) {
        await queryInterface.bulkInsert('permissions', [{
          ...perm,
          createdAt: new Date(),
          updatedAt: new Date(),
        }]);
        console.log(`Permission '${perm.name}' created.`);
      }
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('permissions', null, {});
  },
};
