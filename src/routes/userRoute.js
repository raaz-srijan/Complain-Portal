const express = require('express');
const router = express.Router();
const { register, verifyUser, login, refreshToken, updateUser, forgotPassword, resetPassword } = require("../controllers/userController");
const { authenticate } = require("../middlewares/authMiddleware");

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.get('/verify/:token', verifyUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

router.put('/update', authenticate, updateUser);

module.exports = router;