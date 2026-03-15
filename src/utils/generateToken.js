const jwt = require('jsonwebtoken');

const JWT_KEY = process.env.JWT_SECRET_KEY
const JWT_REFRESH_KEY = process.env.JWT_REFRESH_KEY

function generateJWT(payload, expiresIn = '1h') {
    return jwt.sign(payload, JWT_KEY, { expiresIn });
}

function generateRefreshJWT(payload, expiresIn = '7d') {
    return jwt.sign(payload, JWT_REFRESH_KEY, { expiresIn });
}

function verifyJWT(token) {
    return jwt.verify(token, JWT_KEY)
}

function verifyRefreshJWT(token) {
    return jwt.verify(token, JWT_REFRESH_KEY);
}

module.exports = { generateJWT, verifyJWT, generateRefreshJWT, verifyRefreshJWT };