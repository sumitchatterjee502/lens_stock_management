'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('products', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      skuCode: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },
      skuName: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      details: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      groupName: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      coatingId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'coating_master',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      categoryId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'category_master',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      subCategoryId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'sub_category_master',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      barCodeNo: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true,
      },
      qty: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
      },
      eyeType: {
        type: Sequelize.ENUM('LE', 'RE', 'BOTH'),
        allowNull: true,
      },
      sph: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
      cyl: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
      add: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
      axis: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      shortfall: {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 0,
      },
      status: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      importType: {
        type: Sequelize.ENUM('manual', 'excel'),
        allowNull: false,
        defaultValue: 'manual',
      },
      createdBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'admins',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      updatedBy: {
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
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Add indexes for search performance
    await queryInterface.addIndex('products', ['skuCode'], {
      name: 'idx_products_sku_code',
    });
    await queryInterface.addIndex('products', ['barCodeNo'], {
      name: 'idx_products_barcode',
    });
    await queryInterface.addIndex('products', ['name'], {
      name: 'idx_products_name',
    });
    await queryInterface.addIndex('products', ['coatingId'], {
      name: 'idx_products_coating',
    });
    await queryInterface.addIndex('products', ['categoryId'], {
      name: 'idx_products_category',
    });
    await queryInterface.addIndex('products', ['subCategoryId'], {
      name: 'idx_products_sub_category',
    });
    await queryInterface.addIndex('products', ['status'], {
      name: 'idx_products_status',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('products');
  },
};
