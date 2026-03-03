'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('activity_logs', {
      id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      adminId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'admins',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      action: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: 'Action performed: CREATE, READ, UPDATE, DELETE',
      },
      module: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: 'Module name: coating, category, product, etc.',
      },
      endpoint: {
        type: Sequelize.STRING(255),
        allowNull: false,
        comment: 'API endpoint called',
      },
      method: {
        type: Sequelize.STRING(10),
        allowNull: false,
        comment: 'HTTP method: GET, POST, PUT, DELETE',
      },
      requestBody: {
        type: Sequelize.TEXT('long'),
        allowNull: true,
        comment: 'Request body JSON',
      },
      responseStatus: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'HTTP response status code',
      },
      responseBody: {
        type: Sequelize.TEXT('long'),
        allowNull: true,
        comment: 'Response body JSON (optional)',
      },
      ipAddress: {
        type: Sequelize.STRING(45),
        allowNull: true,
        comment: 'Client IP address',
      },
      userAgent: {
        type: Sequelize.STRING(500),
        allowNull: true,
        comment: 'Client user agent',
      },
      entityId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'ID of the affected entity',
      },
      entityType: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: 'Type of entity: Product, Coating, Category, etc.',
      },
      oldValues: {
        type: Sequelize.TEXT('long'),
        allowNull: true,
        comment: 'Previous values before update (JSON)',
      },
      newValues: {
        type: Sequelize.TEXT('long'),
        allowNull: true,
        comment: 'New values after update (JSON)',
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Add indexes for querying logs
    await queryInterface.addIndex('activity_logs', ['adminId'], {
      name: 'idx_activity_logs_admin',
    });
    await queryInterface.addIndex('activity_logs', ['action'], {
      name: 'idx_activity_logs_action',
    });
    await queryInterface.addIndex('activity_logs', ['module'], {
      name: 'idx_activity_logs_module',
    });
    await queryInterface.addIndex('activity_logs', ['createdAt'], {
      name: 'idx_activity_logs_created_at',
    });
    await queryInterface.addIndex('activity_logs', ['entityType', 'entityId'], {
      name: 'idx_activity_logs_entity',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('activity_logs');
  },
};
