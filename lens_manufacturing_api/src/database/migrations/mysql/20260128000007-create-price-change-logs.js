'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('price_change_logs', {
      id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      productId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'products',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      oldPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        comment: 'Previous price before change',
      },
      newPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        comment: 'New price after change',
      },
      priceDifference: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        comment: 'Difference between new and old price',
      },
      percentageChange: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        comment: 'Percentage change in price',
      },
      changeReason: {
        type: Sequelize.STRING(500),
        allowNull: true,
        comment: 'Reason for price change',
      },
      changedBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'admins',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Add indexes for querying price history
    await queryInterface.addIndex('price_change_logs', ['productId'], {
      name: 'idx_price_change_logs_product',
    });
    await queryInterface.addIndex('price_change_logs', ['changedBy'], {
      name: 'idx_price_change_logs_changed_by',
    });
    await queryInterface.addIndex('price_change_logs', ['createdAt'], {
      name: 'idx_price_change_logs_created_at',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('price_change_logs');
  },
};
