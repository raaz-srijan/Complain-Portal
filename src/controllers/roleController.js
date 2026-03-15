const Role = require("../models/roleSchema");
const Permission = require("../models/permissionSchema");

async function addRole(req, res) {
    try {
        const { name, permissions } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: "Role name is required" });
        }

        const existingRole = await Role.findOne({ name });
        if (existingRole) {
            return res.status(400).json({ success: false, message: "Role already exists" });
        }

        let validPermissions = [];
        if (permissions && Array.isArray(permissions)) {
            const foundPermissions = await Permission.find({ _id: { $in: permissions } });
            validPermissions = foundPermissions.map(p => p._id);
        }

        const newRole = new Role({
            name,
            permissions: validPermissions
        });
        await newRole.save();

        return res.status(201).json({ success: true, message: "Role added successfully", role: newRole });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function getRoles(req, res) {
    try {
        const roles = await Role.find().populate("permissions", "name group");
        return res.status(200).json({ success: true, roles });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function getRoleById(req, res) {
    try {
        const { id } = req.params;
        const role = await Role.findById(id).populate("permissions", "name group");

        if (!role) {
            return res.status(404).json({ success: false, message: "Role not found" });
        }

        return res.status(200).json({ success: true, role });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function updateRole(req, res) {
    try {
        const { id } = req.params;
        const { name, permissions } = req.body;

        const role = await Role.findById(id);
        if (!role) {
            return res.status(404).json({ success: false, message: "Role not found" });
        }

        if (name) role.name = name;

        if (permissions && Array.isArray(permissions)) {
            const foundPermissions = await Permission.find({ _id: { $in: permissions } });
            role.permissions = foundPermissions.map(p => p._id);
        }

        await role.save();

        return res.status(200).json({ success: true, message: "Role updated successfully", role });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function deleteRole(req, res) {
    try {
        const { id } = req.params;
        const role = await Role.findByIdAndDelete(id);

        if (!role) {
            return res.status(404).json({ success: false, message: "Role not found" });
        }

        return res.status(200).json({ success: true, message: "Role deleted successfully" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

module.exports = {
    addRole,
    getRoles,
    getRoleById,
    updateRole,
    deleteRole
};
