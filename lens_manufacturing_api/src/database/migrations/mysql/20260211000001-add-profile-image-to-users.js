'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'profile_image', {
      type: Sequelize.STRING(255),
      allowNull: true,
      defaultValue: null,
      after: 'phone',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'profile_image');
  },
};
