'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // cartMasterId has no FK constraint in DB — just make it nullable
    await queryInterface.sequelize.query(
      'ALTER TABLE `order_master` MODIFY COLUMN `cartMasterId` INT NULL',
    );
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      'ALTER TABLE `order_master` MODIFY COLUMN `cartMasterId` INT NOT NULL',
    );
  },
};
