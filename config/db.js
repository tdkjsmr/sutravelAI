const { Sequelize } = require("sequelize");
const { database } = require("./default");

const { database: databaseName, userName, password, host, port } = database.mysql;

const db = new Sequelize(databaseName, userName, password, {
    host,
    port,
    dialect: "mysql",
    logging: false,
    define: {
        freezeTableName: true,
        timestamps: false,
    },
});

db.sync({ alter: database.syncAlter }).catch((error) => {
    console.error("MySQL 数据库初始化失败：", error.message);
});

module.exports = db;
