const db = require("@/config/db");
const { DataTypes } = require("sequelize");

const User = db.define("user-info", {
    nickName: {
        type: DataTypes.STRING(40),
        allowNull: false,
        primaryKey: true,
    },
    avatar: {
        type: DataTypes.STRING(2048),
        allowNull: false,
    },
    passwordHash: {
        type: DataTypes.STRING(255),
        allowNull: true,
    },
    createTime: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: () => new Date().toISOString(),
    },
});

module.exports = User;
