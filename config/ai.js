const OpenAI = require("openai");
const { ZhipuAI } = require("zhipuai-sdk-nodejs-v4");
const { aliyun, zhipu } = require("./default");

let dashscopeClient;
let zhipuClient;

function missingProviderKey(provider) {
    throw {
        msg: `${provider} 服务尚未配置，请联系管理员`,
        code: 503,
        validate: null,
    };
}

function getDashscopeClient() {
    if (!aliyun.apiKey) {
        missingProviderKey("通义千问");
    }
    if (!dashscopeClient) {
        dashscopeClient = new OpenAI({
            apiKey: aliyun.apiKey,
            baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
        });
    }
    return dashscopeClient;
}

function getZhipuClient() {
    if (!zhipu.apiKey) {
        missingProviderKey("智谱 AI");
    }
    if (!zhipuClient) {
        zhipuClient = new ZhipuAI({ apiKey: zhipu.apiKey });
    }
    return zhipuClient;
}

module.exports = {
    getDashscopeClient,
    getZhipuClient,
};
