'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add userId column
    await queryInterface.addColumn('activity_logs', 'userId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      after: 'adminId',
    });

    // Add userType column
    await queryInterface.addColumn('activity_logs', 'userType', {
      type: Sequelize.ENUM('admin', 'user', 'anonymous'),
      allowNull: true,
      defaultValue: 'anonymous',
      after: 'userId',
    });

    // Add index for userId
    await queryInterface.addIndex('activity_logs', ['userId'], {
      name: 'idx_activity_logs_user',
    });

    // Add index for userType
    await queryInterface.addIndex('activity_logs', ['userType'], {
      name: 'idx_activity_logs_user_type',
    });
  },

  async down(queryInterface) {
    // Remove indexes
    await queryInterface.removeIndex('activity_logs', 'idx_activity_logs_user');
    await queryInterface.removeIndex('activity_logs', 'idx_activity_logs_user_type');

    // Remove columns
    await queryInterface.removeColumn('activity_logs', 'userType');
    await queryInterface.removeColumn('activity_logs', 'userId');
  },
};
