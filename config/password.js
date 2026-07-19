const crypto = require("crypto");

function scryptAsync(password, salt) {
    return new Promise((resolve, reject) => {
        crypto.scrypt(password, salt, 64, (error, derivedKey) => {
            if (error) {
                reject(error);
                return;
            }
            resolve(derivedKey.toString("hex"));
        });
    });
}

async function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const digest = await scryptAsync(password, salt);
    return `scrypt:${salt}:${digest}`;
}

async function verifyPassword(password, storedValue) {
    const [algorithm, salt, digest] = String(storedValue || "").split(":");
    if (algorithm !== "scrypt" || !salt || !digest) {
        return false;
    }

    const calculated = await scryptAsync(password, salt);
    const left = Buffer.from(calculated, "hex");
    const right = Buffer.from(digest, "hex");
    return left.length === right.length && crypto.timingSafeEqual(left, right);
}

module.exports = {
    hashPassword,
    verifyPassword,
};
