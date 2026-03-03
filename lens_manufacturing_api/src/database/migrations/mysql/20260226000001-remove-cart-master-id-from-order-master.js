'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
      `SELECT CONSTRAINT_NAME as name
       FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'order_master'
         AND COLUMN_NAME = 'cartMasterId'
         AND REFERENCED_TABLE_NAME IS NOT NULL
       LIMIT 1`,
    );
    if (rows && rows.length > 0 && rows[0].name) {
      await queryInterface.sequelize.query(
        `ALTER TABLE \`order_master\` DROP FOREIGN KEY \`${rows[0].name}\``,
      );
    }
    await queryInterface.removeColumn('order_master', 'cartMasterId');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.addColumn('order_master', 'cartMasterId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'cart_master',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
  },
};
