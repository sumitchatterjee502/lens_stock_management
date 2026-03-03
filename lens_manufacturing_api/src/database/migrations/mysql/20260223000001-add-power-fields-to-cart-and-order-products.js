'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // cart_products: add eyeType, sph, cyl, add, axis (stored power snapshot)
    await queryInterface.addColumn('cart_products', 'eyeType', {
      type: Sequelize.ENUM('RE', 'LE'),
      allowNull: true,
      after: 'itemPrice',
    });

    await queryInterface.addColumn('cart_products', 'sph', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
      after: 'eyeType',
    });

    await queryInterface.addColumn('cart_products', 'cyl', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
      after: 'sph',
    });

    await queryInterface.addColumn('cart_products', 'add', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
      after: 'cyl',
    });

    await queryInterface.addColumn('cart_products', 'axis', {
      type: Sequelize.INTEGER,
      allowNull: true,
      after: 'add',
    });

    // order_products: add eyeType, sph, cyl, add, axis (stored power snapshot)
    await queryInterface.addColumn('order_products', 'eyeType', {
      type: Sequelize.ENUM('RE', 'LE'),
      allowNull: true,
      after: 'itemPrice',
    });

    await queryInterface.addColumn('order_products', 'sph', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
      after: 'eyeType',
    });

    await queryInterface.addColumn('order_products', 'cyl', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
      after: 'sph',
    });

    await queryInterface.addColumn('order_products', 'add', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
      after: 'cyl',
    });

    await queryInterface.addColumn('order_products', 'axis', {
      type: Sequelize.INTEGER,
      allowNull: true,
      after: 'add',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('cart_products', 'axis');
    await queryInterface.removeColumn('cart_products', 'add');
    await queryInterface.removeColumn('cart_products', 'cyl');
    await queryInterface.removeColumn('cart_products', 'sph');
    await queryInterface.removeColumn('cart_products', 'eyeType');

    await queryInterface.removeColumn('order_products', 'axis');
    await queryInterface.removeColumn('order_products', 'add');
    await queryInterface.removeColumn('order_products', 'cyl');
    await queryInterface.removeColumn('order_products', 'sph');
    await queryInterface.removeColumn('order_products', 'eyeType');
  },
};
