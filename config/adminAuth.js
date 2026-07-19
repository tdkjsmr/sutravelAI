const crypto = require("crypto");
const { admin } = require("./default");

module.exports = async (ctx, next) => {
    const provided = ctx.get("x-admin-api-key");
    if (!admin.apiKey || !provided) {
        throw { msg: "没有管理员访问权限", code: 403, validate: null };
    }

    const expectedBuffer = Buffer.from(admin.apiKey);
    const providedBuffer = Buffer.from(provided);
    if (expectedBuffer.length !== providedBuffer.length || !crypto.timingSafeEqual(expectedBuffer, providedBuffer)) {
        throw { msg: "没有管理员访问权限", code: 403, validate: null };
    }

    await next();
};
