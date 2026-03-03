'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('order_master', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      orderNo: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      cartMasterId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'cart_master',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      totalNoItem: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      totalPrice: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0.00,
      },
      status: {
        type: Sequelize.TINYINT,
        allowNull: false,
        defaultValue: 1,
        comment: '1: pending, 2: confirmed, 3: processing, 4: completed, 5: cancelled',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('order_master', ['userId'], {
      name: 'idx_order_master_user_id',
    });

    await queryInterface.addIndex('order_master', ['orderNo'], {
      unique: true,
      name: 'idx_order_master_order_no',
    });

    await queryInterface.addIndex('order_master', ['status'], {
      name: 'idx_order_master_status',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('order_master');
  },
};
