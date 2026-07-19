const User = require("@/model/user");
const Validate = require("@/validate/index");
const generateToken = require("@/config/jwt");
const { hashPassword, verifyPassword } = require("@/config/password");

class UserController {
    async login(ctx) {
        const body = ctx.request.body || {};
        const nickName = typeof body.nickName === "string" ? body.nickName.trim() : "";
        const avatar = typeof body.avatar === "string" ? body.avatar.trim() : "";
        const password = typeof body.password === "string" ? body.password : "";

        await Validate.nullCheck(nickName, "请输入昵称", "nickName");
        await Validate.nullCheck(avatar, "请上传头像", "avatar");
        await Validate.nullCheck(password, "请输入密码", "password");

        if (nickName.length < 2 || nickName.length > 40 || /[\u0000-\u001f]/.test(nickName)) {
            throw { msg: "昵称长度需要在 2 到 40 个字符之间", code: 422, validate: null };
        }
        if (password.length < 8 || password.length > 128) {
            throw { msg: "密码长度需要在 8 到 128 个字符之间", code: 422, validate: null };
        }

        let userInfo = await User.findOne({ where: { nickName } });
        if (!userInfo) {
            userInfo = await User.create({
                nickName,
                avatar,
                passwordHash: await hashPassword(password),
            });
        } else if (!userInfo.passwordHash || !(await verifyPassword(password, userInfo.passwordHash))) {
            throw { msg: "昵称或密码错误", code: 401, validate: null };
        }

        ctx.send({
            token: generateToken(userInfo.nickName),
            nickName: userInfo.nickName,
            avatar: userInfo.avatar,
        });
    }
}

module.exports = new UserController();
