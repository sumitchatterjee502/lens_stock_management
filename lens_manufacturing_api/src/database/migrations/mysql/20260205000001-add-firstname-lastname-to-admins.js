'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('admins', 'firstName', {
      type: Sequelize.STRING(100),
      allowNull: true,
      after: 'id',
    });

    await queryInterface.addColumn('admins', 'lastName', {
      type: Sequelize.STRING(100),
      allowNull: true,
      after: 'firstName',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('admins', 'lastName');
    await queryInterface.removeColumn('admins', 'firstName');
  },
};
