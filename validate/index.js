class Validate {
    async undefinedCheck(value, parameter) {
        if (value === undefined || value === null) {
            throw { msg: `${parameter}字段未填写`, code: 400, validate: null };
        }
    }

    async nullCheck(value, tips, parameter) {
        await this.undefinedCheck(value, parameter);
        if (typeof value !== "string") {
            throw { msg: `${parameter}字段必须是字符串类型`, code: 400, validate: null };
        }
        if (value.trim() === "") {
            throw { msg: tips, code: 422, validate: null };
        }
    }

    async isarrayCheck(value, tips, parameter) {
        await this.undefinedCheck(value, parameter);
        if (!Array.isArray(value)) {
            throw { msg: `${parameter}字段必须是数组类型`, code: 400, validate: null };
        }
        if (value.length <= 0) {
            throw { msg: tips, code: 422, validate: null };
        }
    }
}

module.exports = new Validate();
