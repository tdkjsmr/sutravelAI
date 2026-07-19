const jwt = require("jsonwebtoken");
const { userToken } = require("./default");

function generateToken(uid) {
    return jwt.sign(
        { uid },
        userToken.secretkey,
        {
            algorithm: "HS256",
            expiresIn: userToken.expiresIn,
            issuer: userToken.issuer,
            audience: userToken.audience,
        }
    );
}

module.exports = generateToken;
