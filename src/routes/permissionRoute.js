const express = require('express');
const router = express.Router();
const { addPermission, getPermissions, getPermissionById, updatePermission, deletePermission } = require("../controllers/permissionController");
const { authenticate, authorizePermissions, requireRole } = require("../middlewares/authMiddleware");

router.use(authenticate);
router.use(authorizePermissions("manage_permissions"));

router.post('/', addPermission);
router.get('/', getPermissions);
router.get('/:id', getPermissionById);
router.put('/:id', updatePermission);
router.delete('/:id', deletePermission);

module.exports = router;
