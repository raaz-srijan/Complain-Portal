const express = require('express');
const router = express.Router();
const { register, verifyUser, login, refreshToken, updateUser, googleLogin } = require("../controllers/userController");
const { authenticate } = require("../middlewares/authMiddleware");

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.get('/verify/:token', verifyUser);

router.put('/update', authenticate, updateUser);
router.post("/google-login", googleLogin)

module.exports = router;