const express = require('express');
const router = express.Router();
const upload = require("../utils/multer");
const { addComplaint, getComplaints, getComplaintById, updateComplaint, deleteComplaint } = require("../controllers/complaintController");
const { authenticate, authorizePermissions } = require("../middlewares/authMiddleware");

router.get('/', authenticate, authorizePermissions("complaint:view_public"), getComplaints);
router.get('/:id', authenticate, authorizePermissions("complaint:view_public"), getComplaintById);

router.post('/', authenticate, authorizePermissions("complaint:create"), upload.array('attachments'), addComplaint);

router.put('/:id', authenticate, authorizePermissions("complaint:edit_own"), upload.array('attachments'), updateComplaint);
router.delete('/:id', authenticate, authorizePermissions("complaint:delete_own"), deleteComplaint);

module.exports = router;
