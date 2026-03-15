const Review = require("../models/reviewSchema");
const Complaint = require("../models/complaintSchema");
const Role = require("../models/roleSchema");

async function addReview(req, res) {
    try {
        const userId = req.user.id;
        const { complaintId, isLiked, comment } = req.body;

        if (!complaintId) {
            return res.status(400).json({ success: false, message: "Complaint ID is required" });
        }

        const complaintExists = await Complaint.findById(complaintId);
        if (!complaintExists) {
            return res.status(404).json({ success: false, message: "Complaint not found" });
        }

        let review = await Review.findOne({ userId, complaintId });
        if (review) {
            return res.status(400).json({ success: false, message: "You have already reviewed this complaint. Please update your existing review." });
        }

        review = new Review({
            userId,
            complaintId,
            isLiked: isLiked || false,
            comment: comment || "",
        });

        await review.save();

        return res.status(201).json({
            success: true,
            message: "Review added successfully",
            review
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: "You have already reviewed this complaint." });
        }
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function getReviewsByComplaint(req, res) {
    try {
        const { complaintId } = req.params;

        const reviews = await Review.find({ complaintId })
            .populate("userId", "name email")
            .populate("replies.userId", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: reviews.length,
            reviews
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function getReviewById(req, res) {
    try {
        const { id } = req.params;

        const review = await Review.findById(id)
            .populate("userId", "name email")
            .populate("replies.userId", "name email");

        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found" });
        }

        return res.status(200).json({
            success: true,
            review
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function updateReview(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const { isLiked, comment } = req.body;

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found" });
        }

        if (review.userId.toString() !== userId) {
            const userRole = await Role.findById(req.user.roleId).populate("permissions");
            const hasOverride = userRole?.permissions.some(p => p.name === "comment:moderate" || p.name === "complaint:edit_any");
            
            if(!hasOverride){
                return res.status(403).json({ success: false, message: "Not authorized to update this review/comment" });
            }
        }

        if (isLiked !== undefined) {
            review.isLiked = isLiked;
        }

        if (comment !== undefined) {
            review.comment = comment;
        }

        await review.save();

        return res.status(200).json({
            success: true,
            message: "Review updated successfully",
            review
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function deleteReview(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found" });
        }

        if (review.userId.toString() !== userId) {
            const userRole = await Role.findById(req.user.roleId).populate("permissions");
            const hasOverride = userRole?.permissions.some(p => p.name === "comment:delete_any");
            
            if(!hasOverride) {
                return res.status(403).json({ success: false, message: "Not authorized to delete this review" });
            }
        }

        await Review.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Review deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}


async function addReplyToReview(req, res) {
    try {
        const { id } = req.params; 
        const userId = req.user.id;
        const { comment } = req.body;

        if (!comment) {
            return res.status(400).json({ success: false, message: "Comment content is required for a reply" });
        }

        const review = await Review.findById(id);
        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found" });
        }

        review.replies.push({
            userId,
            comment
        });

        await review.save();

        return res.status(201).json({
            success: true,
            message: "Reply added successfully",
            review
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function deleteReply(req, res) {
    try {
        const { id, replyId } = req.params;
        const userId = req.user.id;

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({ success: false, message: "Review not found" });
        }

        const reply = review.replies.id(replyId);

        if (!reply) {
            return res.status(404).json({ success: false, message: "Reply not found" });
        }

        if (reply.userId.toString() !== userId) {
             const userRole = await Role.findById(req.user.roleId).populate("permissions");
             const hasOverride = userRole?.permissions.some(p => p.name === "comment:delete_any" || p.name === "comment:moderate");
             
             if(!hasOverride) {
                 return res.status(403).json({ success: false, message: "Not authorized to delete this reply" });
             }
        }

        review.replies.pull(replyId);
        await review.save();

        return res.status(200).json({
            success: true,
            message: "Reply deleted successfully",
            review
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

module.exports = {
    addReview,
    getReviewsByComplaint,
    getReviewById,
    updateReview,
    deleteReview,
    addReplyToReview,
    deleteReply
};
