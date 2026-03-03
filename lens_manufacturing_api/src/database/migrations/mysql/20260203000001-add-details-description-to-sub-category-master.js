'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('sub_category_master', 'details', {
      type: Sequelize.TEXT('long'),
      allowNull: true,
      after: 'code',
    });
    await queryInterface.addColumn('sub_category_master', 'description', {
      type: Sequelize.TEXT('long'),
      allowNull: true,
      after: 'details',
    });
    await queryInterface.addColumn('sub_category_master', 'stockGroup', {
      type: Sequelize.TEXT(),
      allowNull: true,
      after: 'description',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('sub_category_master', 'description');
    await queryInterface.removeColumn('sub_category_master', 'details');
    await queryInterface.removeColumn('sub_category_master', 'stockGroup');
  },
};
