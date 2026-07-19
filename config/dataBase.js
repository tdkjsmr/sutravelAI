const { database } = require("@/config/default");
const mongoose = require("mongoose");

mongoose.pluralize(null);
const { Schema, model } = mongoose;

mongoose.connect(database.mongoUri)
    .then(() => {
        console.log("MongoDB 数据库连接成功");
    })
    .catch((error) => {
        console.error("MongoDB 数据库连接失败：", error.message);
    });

module.exports = {
    Schema,
    model,
    mongoose,
};
