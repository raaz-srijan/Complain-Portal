const mongoose = require("mongoose");

const replySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    comment: {
        type: String,
        trim: true,
        required: true,
    }
}, { timestamps: true });

const reviewSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    complaintId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Complaint",
        required: true,
    },
    isLiked: {
        type: Boolean,
        default: false,
    },
    comment: {
        type: String,
        trim: true,
    },
    replies: [replySchema]
}, { timestamps: true });

reviewSchema.index({ userId: 1, complaintId: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);