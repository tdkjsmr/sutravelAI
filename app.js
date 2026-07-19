const fs = require("fs");
const path = require("path");
const Koa = require("koa");
const cors = require("@koa/cors");
const json = require("koa-json");
const bodyParser = require("koa-bodyparser");
const koaStatic = require("koa-static");
const Redis = require("ioredis");
const { addAliases } = require("module-alias");

const config = require("./config/default");

addAliases({ "@": __dirname });

const responseHandler = require("@/config/result");
const errorHandler = require("@/config/errorHandler");
const rateLimit = require("@/config/rateLimit");
const router = require("@/router");

const app = new Koa();
app.proxy = config.env.trustProxy;

fs.mkdirSync(config.env.uploadDir, { recursive: true });

const redisClient = new Redis(config.redis.url, {
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
});

redisClient.on("error", (error) => {
    console.error("Redis 连接异常：", error.message);
});

app.use(responseHandler);
app.use(errorHandler);
app.use(json());
app.use(bodyParser({ jsonLimit: "1mb", formLimit: "1mb" }));
app.use(cors({
    origin: (ctx) => {
        const origin = ctx.get("Origin");
        if (!origin) {
            return "";
        }
        return config.env.corsOrigins.includes(origin) ? origin : "";
    },
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Admin-Api-Key"],
    maxAge: 600,
}));
app.use(rateLimit);
app.use(koaStatic(path.join(__dirname, "public"), { index: false }));
app.use(async (ctx, next) => {
    ctx.redis = redisClient;
    await next();
});
app.use(router.routes()).use(router.allowedMethods());

const server = app.listen(config.env.port, config.env.host, () => {
    console.log(`服务已启动：http://${config.env.host}:${config.env.port}`);
});

async function shutdown(signal) {
    console.log(`收到 ${signal}，开始关闭服务`);
    server.close();
    await redisClient.quit();
    process.exit(0);
}

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

module.exports = app;
