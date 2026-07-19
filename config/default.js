const path = require("path");
const crypto = require("crypto");

const isProduction = process.env.NODE_ENV === "production";

function readEnv(name, fallback = "") {
    const value = process.env[name];
    return value === undefined ? fallback : String(value).trim();
}

function requiredInProduction(name, fallback = "") {
    const value = readEnv(name, fallback);
    if (isProduction && !value) {
        throw new Error(`生产环境缺少必填配置：${name}`);
    }
    return value;
}

function readInteger(name, fallback) {
    const value = Number.parseInt(readEnv(name, String(fallback)), 10);
    return Number.isFinite(value) ? value : fallback;
}

const developmentJwtSecret = crypto.randomBytes(32).toString("hex");
const configuredJwtSecret = readEnv("JWT_SECRET");
const corsOrigins = readEnv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

module.exports = {
    env: {
        isProduction,
        port: readInteger("PORT", 7000),
        host: readEnv("HOST", "0.0.0.0"),
        corsOrigins,
        trustProxy: readEnv("TRUST_PROXY", "false") === "true",
        publicBaseUrl: readEnv("PUBLIC_BASE_URL"),
        uploadDir: path.resolve(readEnv("UPLOAD_DIR", path.join(__dirname, "..", "public", "uploads"))),
        uploadMaxMb: readInteger("UPLOAD_MAX_MB", 5),
        rateLimitWindowMs: readInteger("RATE_LIMIT_WINDOW_MS", 60 * 1000),
        rateLimitMax: readInteger("RATE_LIMIT_MAX", 60),
    },
    aliyun: {
        apiKey: readEnv("DASHSCOPE_API_KEY"),
        appCode: readEnv("ALIYUN_WEATHER_APPCODE"),
        appCode2: readEnv("ALIYUN_TRAIN_APPCODE"),
        queryTrainTicketsUrl: readEnv("ALIYUN_TRAIN_API_URL", "https://jisutrain.market.alicloudapi.com/train/station2s"),
        queryWeatherUrl: readEnv("ALIYUN_WEATHER_API_URL", "https://weather01.market.alicloudapi.com/day15"),
    },
    zhipu: {
        apiKey: readEnv("ZHIPU_API_KEY"),
    },
    database: {
        mongoUri: isProduction ? requiredInProduction("MONGO_URI") : readEnv("MONGO_URI", "mongodb://127.0.0.1:27017/agentdata"),
        mysql: {
            database: requiredInProduction("MYSQL_DATABASE", "aitravel"),
            userName: requiredInProduction("MYSQL_USER", "root"),
            password: requiredInProduction("MYSQL_PASSWORD"),
            host: requiredInProduction("MYSQL_HOST", "127.0.0.1"),
            port: readInteger("MYSQL_PORT", 3306),
        },
        syncAlter: readEnv("DB_SYNC_ALTER", "false") === "true",
    },
    redis: {
        url: isProduction ? requiredInProduction("REDIS_URL") : readEnv("REDIS_URL", "redis://127.0.0.1:6379"),
    },
    userToken: {
        secretkey: isProduction ? requiredInProduction("JWT_SECRET") : configuredJwtSecret || developmentJwtSecret,
        expiresIn: readEnv("JWT_EXPIRES_IN", "12h"),
        issuer: readEnv("JWT_ISSUER", "sutravelai-api"),
        audience: readEnv("JWT_AUDIENCE", "sutravelai-user"),
    },
    admin: {
        apiKey: isProduction ? requiredInProduction("ADMIN_API_KEY") : readEnv("ADMIN_API_KEY"),
    },
    ai: {
        systemContent: readEnv(
            "AI_SYSTEM_CONTENT",
            "你是江苏省旅游小助手苏游宝，负责提供江苏省旅游相关的攻略、景点、美食、车票和天气查询帮助。"
        ),
        deepseekSystemContent: readEnv(
            "DEEPSEEK_SYSTEM_CONTENT",
            "你是江苏省旅游小助手苏游宝，专注于江苏省旅游问题，并在无法实时查询时明确提示用户。"
        ),
    },
};
