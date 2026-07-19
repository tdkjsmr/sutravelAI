const { env } = require("./default");

const buckets = new Map();

module.exports = async (ctx, next) => {
    const key = `${ctx.ip}:${ctx.path}`;
    const now = Date.now();
    const current = buckets.get(key);

    if (!current || now - current.startedAt >= env.rateLimitWindowMs) {
        buckets.set(key, { startedAt: now, count: 1 });
        await next();
        return;
    }

    if (current.count >= env.rateLimitMax) {
        ctx.set("Retry-After", String(Math.ceil((env.rateLimitWindowMs - (now - current.startedAt)) / 1000)));
        throw { msg: "请求过于频繁，请稍后再试", code: 429, validate: null };
    }

    current.count += 1;
    await next();
};
