'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('admins', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      email: {
        type: Sequelize.STRING(191), // safe for utf8mb4 unique index
        allowNull: false,
        unique: true,
      },

      passwordHash: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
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

    // Optional: if your MySQL version supports it and you want auto-update timestamps
    // Some setups require a separate query:
    // await queryInterface.sequelize.query(
    //   'ALTER TABLE admins MODIFY updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;'
    // );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('admins');
  },
};
