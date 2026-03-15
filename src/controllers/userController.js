const User = require("../models/userSchema");
const bcrypt = require("bcrypt");
const Role = require("../models/roleSchema");
const { generateJWT, verifyJWT, generateRefreshJWT, verifyRefreshJWT } = require("../utils/generateToken");
const {OAuth2Client} = require("google-auth-library");

async function register(req, res) {

    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password)
            return res.status(400).json({ success: false, message: "Please fill all the required fields" });

        const existUser = await User.findOne({ email: email.toLowerCase() });
        if (existUser)
            return res.status(400).json({ success: false, message: "Already registered with this email" });

        if (password.length < 6)
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters long" });

        const hashedPassword = await bcrypt.hash(password, 12);

        const defaultRole = await Role.findOne({ name: "user" });
        if (!defaultRole)
            return res.status(404).json({ success: false, message: "Invalid role id" });

        const newUser = await User.create({ name, email: email.toLowerCase(), password: hashedPassword, isVerified: false, provider: "local", roleId: defaultRole._id });

        const tokenPayload = { id: newUser._id, roleId: newUser.roleId };
        const token = generateJWT(tokenPayload);
        const refreshToken = generateRefreshJWT(tokenPayload);

        return res.status(201).json({ success: true, message: "User registered successfully", token, refreshToken });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function googleLogin(req, res) {
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Missing Google credential",
            });
        }

        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        const { name, email, email_verified } = payload;

        if (!email_verified) {
            return res.status(400).json({
                success: false,
                message: "Google email not verified",
            });
        }

        const normalizedEmail = email.toLowerCase();

        const defaultRole = await Role.findOne({ name: "user" });
        if (!defaultRole) {
            return res.status(400).json({
                success: false,
                message: "Invalid role configuration",
            });
        }

        let user = await User.findOne({ email: normalizedEmail }).populate('roleId');

        if (user && user.provider && user.provider !== "google") {
            return res.status(400).json({
                success: false,
                message: "Email already registered with password login",
            });
        }

        if (!user) {
            user = await User.create({
                name,
                email: normalizedEmail,
                provider: "google",
                roleId: defaultRole._id,
                isVerified: true,
            });

            user.roleId = defaultRole;
        }

        const token = generateJWT({
            id: user._id,
            email: user.email,
            role: user.roleId?.name,
        });

        const refreshToken = generateRefreshJWT({
            id: user._id,
            email: user.email,
            role: user.roleId?.name,
        });

        return res.status(200).json({
            success: true,
            message: "Google login successful",
            token,
            refreshToken
        });
    } catch (error) {
        console.error("Google Login Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
}

async function verifyUser(req, res) {
    try {
        const { token } = req.params;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Verification token missing"
            });
        }

        let decoded;

        try {
            decoded = verifyJWT(token);
        } catch (err) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        if (!decoded?.id) {
            return res.status(400).json({
                success: false,
                message: "Invalid token payload"
            });
        }

        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.isVerified) {
            return res.status(200).json({
                success: true,
                message: "User already verified"
            });
        }

        user.isVerified = true;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully"
        });

    } catch (error) {
        console.error("Verify user error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
}


async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ success: false, message: "Please fill all the requried fields" });

        const existUser = await User.findOne({ email: email.toLowerCase() });

        if (!existUser)
            return res.status(404).json({ success: false, message: "Incorrect email or password" });

        const isMatch = await bcrypt.compare(existUser.password, password);

        if (!isMatch)
            return res.status(400).json({ success: false, message: "Incorrect email or password" });


        if (!existUser.isVerified)
            return res.status(403).json({ success: false, message: "User is not verified" });

        const tokenPayload = { id: existUser._id, roleId: existUser.roleId };
        const token = generateJWT(tokenPayload);
        const refreshToken = generateRefreshJWT(tokenPayload);

        return res.status(200).json({ success: true, message: "Login successfull", token, refreshToken });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}


async function refreshToken(req, res) {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({ success: false, message: "Refresh token is missing" });
        }

        let decoded;
        try {
            decoded = verifyRefreshJWT(refreshToken);
        } catch (err) {
            return res.status(401).json({ success: false, message: "Invalid or expired refresh token. Please login again." });
        }

        if (!decoded || !decoded.id) {
            return res.status(400).json({ success: false, message: "Invalid refresh token payload" });
        }

        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (!user.isVerified) {
            return res.status(403).json({ success: false, message: "User is not verified" });
        }

        const tokenPayload = { id: user._id, roleId: user.roleId };

        const newAccessToken = generateJWT(tokenPayload);
        const newRefreshToken = generateRefreshJWT(tokenPayload);

        return res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            token: newAccessToken,
            refreshToken: newRefreshToken
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}


async function updateUser(req, res) {
    try {
        const userId = req.user.id;
        const { name, currentPassword, newPassword } = req.body;

        const user = await User.findById(userId).select("+password");

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (currentPassword && newPassword) {
            if (newPassword.length < 6) {
                return res.status(400).json({ success: false, message: "New password must be at least 6 characters long" });
            }

            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.status(400).json({ success: false, message: "Current password is incorrect" });
            }

            const hashedNewPassword = await bcrypt.hash(newPassword, 12);
            user.password = hashedNewPassword;
        } else if ((currentPassword && !newPassword) || (!currentPassword && newPassword)) {
            return res.status(400).json({ success: false, message: "Both current password and new password are required to change your password" });
        }

        if (name && name.trim().length > 0) {
            user.name = name.trim();
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                roleId: user.roleId
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

module.exports = { register, verifyUser, login, refreshToken, updateUser, googleLogin };