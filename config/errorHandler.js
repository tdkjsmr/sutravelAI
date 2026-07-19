const logger = require("@/loggerMiddleware");

const errorHandler = async (ctx, next) => {
    try {
        await next();
        logger.info(`输出日志：${ctx.method} ${ctx.url}`);
    } catch (errorData) {
        logger.error({
            message: errorData && errorData.message,
            code: errorData && errorData.code,
            status: errorData && errorData.status,
            path: ctx.path,
        });

        const send = ctx.send || ((data, code, msg, error, serviceCode) => {
            ctx.status = code;
            ctx.body = { data, msg, error, serviceCode };
        });

        if (errorData && errorData.validate === null) {
            send(null, errorData.code || 400, errorData.msg || "请求参数错误", errorData.error || null);
        } else if (errorData && errorData.message === "Unexpected end of form") {
            send(null, 422, "请上传图片", null);
        } else if (errorData && errorData.error) {
            const providerError = errorData.error;
            send(null, 502, "第三方服务调用失败", providerError.message || "服务异常", providerError.code);
        } else {
            const status = errorData && (errorData.status || errorData.statusCode) || 500;
            send(null, status, status >= 500 ? "服务器暂时无法处理请求" : "请求处理失败", null);
        }
    }
};

module.exports = errorHandler;
