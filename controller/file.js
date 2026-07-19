const { env } = require("@/config/default");

class FileController {
    async uploadFile(ctx) {
        if (!ctx.file) {
            throw { msg: "请选择要上传的图片", code: 422, validate: null };
        }

        const baseUrl = env.publicBaseUrl || `${ctx.protocol}://${ctx.host}`;
        ctx.send(`${baseUrl.replace(/\/$/, "")}/uploads/${encodeURIComponent(ctx.file.filename)}`);
    }
}

module.exports = new FileController();
