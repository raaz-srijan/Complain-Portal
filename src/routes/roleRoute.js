const express = require('express');
const router = express.Router();
const { addRole, getRoles, getRoleById, updateRole, deleteRole } = require("../controllers/roleController");
const { authenticate, authorizePermissions } = require("../middlewares/authMiddleware");

router.use(authenticate);
router.use(authorizePermissions("manage_roles"));

router.post('/', addRole);
router.get('/', getRoles);
router.get('/:id', getRoleById);
router.put('/:id', updateRole);
router.delete('/:id', deleteRole);

module.exports = router;
