const jwt = require("jsonwebtoken");
const User = require("../models/userSchema");
const Role = require("../models/roleSchema");
const { verifyJWT } = require("../utils/generateToken");

async function authenticate(req, res, next) {
    try {
        let token;

        if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) {
            return res.status(401).json({ success: false, message: "Not authorized to access this route. Token missing." });
        }

        const decoded = verifyJWT(token);

        if (!decoded || !decoded.id) {
            return res.status(401).json({ success: false, message: "Invalid or expired token." });
        }

        const user = await User.findById(decoded.id).select("-password").populate("roleId");

        if (!user) {
            return res.status(401).json({ success: false, message: "User belonging to this token no longer exists." });
        }

        if (!user.isVerified) {
            return res.status(403).json({ success: false, message: "Your account is not verified. Please verify your email first." });
        }

        req.user = user;

        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ success: false, message: "Session Expired. Please login again." });
        }
        return res.status(500).json({ success: false, message: "Authentication Error", error: error.message });
    }
}


function authorizePermissions(...requiredPermissions) {
    return async (req, res, next) => {
        try {
            if (!req.user || !req.user.roleId) {
                return res.status(403).json({ success: false, message: "Role information missing from user context." });
            }

            const populatedRole = await Role.findById(req.user.roleId._id).populate("permissions", "name");

            if (!populatedRole) {
                return res.status(404).json({ success: false, message: "User Role not found in database." });
            }

            const userPermissions = populatedRole.permissions.map(p => p.name.toLowerCase());

            const hasPermission = requiredPermissions.every(perm => userPermissions.includes(perm.toLowerCase()));

            if (!hasPermission) {
                return res.status(403).json({
                    success: false,
                    message: `You do not have permission to perform this action. Required: [${requiredPermissions.join(', ')}]`
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({ success: false, message: "Authorization Error", error: error.message });
        }
    };
}


function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !req.user.roleId) {
            return res.status(403).json({ success: false, message: "Contextual role information missing." });
        }

        const currentRoleName = req.user.roleId.name.toLowerCase();

        if (!allowedRoles.map(role => role.toLowerCase()).includes(currentRoleName)) {
            return res.status(403).json({ success: false, message: `Access restricted. Your role '${currentRoleName}' is unauthorized.` });
        }

        next();
    };
}


module.exports = {
    authenticate,
    authorizePermissions,
    requireRole
};
