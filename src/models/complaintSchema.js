const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        required: true
    },

    location: {
        province: String,
        district: String,
        municipality: String,
        ward: Number,
        pinpoint: String
    },

    attachments: [{
        attachmentUrl: String,
        attachmentPublicId: String
    }],

    isHidden: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

module.exports = mongoose.model("Complaint", complaintSchema);