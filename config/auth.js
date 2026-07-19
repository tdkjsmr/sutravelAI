const jwt = require("jsonwebtoken");
const { userToken } = require("./default");

const authority = async (ctx, next) => {
    const authorization = ctx.get("authorization");
    const match = authorization.match(/^Bearer\s+(.+)$/i);

    if (!match) {
        throw { msg: "请先登录", code: 401, validate: null };
    }

    try {
        const payload = jwt.verify(match[1], userToken.secretkey, {
            algorithms: ["HS256"],
            issuer: userToken.issuer,
            audience: userToken.audience,
        });

        if (!payload.uid) {
            throw new Error("令牌缺少用户标识");
        }

        ctx.auth = {
            uid: payload.uid,
        };
    } catch (error) {
        const message = error.name === "TokenExpiredError" ? "登录已过期，请重新登录" : "登录凭证无效";
        throw { msg: message, code: 401, validate: null };
    }

    await next();
};

module.exports = authority;
