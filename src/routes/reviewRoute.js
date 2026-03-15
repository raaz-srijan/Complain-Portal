const express = require('express');
const router = express.Router();
const { addReview, getReviewsByComplaint, getReviewById, updateReview, deleteReview, addReplyToReview, deleteReply } = require("../controllers/reviewController");
const { authenticate, authorizePermissions } = require("../middlewares/authMiddleware");

router.get('/complaint/:complaintId', authenticate, authorizePermissions("complaint:view_public"), getReviewsByComplaint);
router.get('/:id', authenticate, authorizePermissions("complaint:view_public"), getReviewById);

router.post('/', authenticate, authorizePermissions("comment:create"), addReview);
router.post('/:id/replies', authenticate, authorizePermissions("comment:create"), addReplyToReview);

router.put('/:id', authenticate, updateReview);

router.delete('/:id', authenticate, authorizePermissions("comment:delete_own"), deleteReview);
router.delete('/:id/replies/:replyId', authenticate, authorizePermissions("comment:delete_own"), deleteReply);

module.exports = router;
