const Complaint = require("../models/complaintSchema");
const Role = require("../models/roleSchema");
const { uploadFile, deleteFilefromCloudinary } = require("../utils/uploadFile");
const fs = require("fs").promises;

async function addComplaint(req, res) {
    let uploadedAttachments = [];

    try {
        const userId = req.user.id;

        if (!userId) {
            return res.status(403).json({ success: false, message: "Please login" });
        }

        const { title, description, categoryId, location } = req.body;

        if (!title || !description || !categoryId) {
            return res.status(400).json({ success: false, message: "Title, description, and categoryId are required." });
        }

        const files = req.files || req.files?.attachments || [];

        for (const file of files) {
            try {
                const uploadResult = await uploadFile(file.path);
                uploadedAttachments.push({
                    attachmentUrl: uploadResult.secure_url,
                    attachmentPublicId: uploadResult.public_id
                });

                await fs.unlink(file.path);
            } catch (uploadError) {
                console.error(`Failed to process file ${file.path}:, uploadError`);
                return res.status(500).json({ success: false, message: "Failed to upload attachments." });
            }
        }

        let parsedLocation = {};
        if (location) {
            try {
                parsedLocation = typeof location === "string" ? JSON.parse(location) : location;
            } catch (err) {
                console.error("Failed to parse location:", err);
            }
        }

        const newComplaint = new Complaint({
            userId,
            title,
            description,
            categoryId,
            location: parsedLocation,
            attachments: uploadedAttachments,
            isHidden: false
        });

        await newComplaint.save();

        return res.status(201).json({
            success: true,
            message: "Complaint added successfully",
            complaint: newComplaint
        });

    } catch (error) {
        for (const attachment of uploadedAttachments) {
            try {
                await deleteFilefromCloudinary(attachment.attachmentPublicId);
            } catch (cleanupError) {
                console.error("Cleanup error (delete from Cloudinary failed):", cleanupError);
            }
        }

        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function getComplaints(req, res) {
    try {
        const complaints = await Complaint.find({ isHidden: false })
            .populate("userId", "name email")
            .populate("categoryId", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            complaints
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function getComplaintById(req, res) {
    try {
        const { id } = req.params;

        const complaint = await Complaint.findById(id)
            .populate("userId", "name email")
            .populate("categoryId", "name");

        if (!complaint) {
            return res.status(404).json({ success: false, message: "Complaint not found" });
        }

        return res.status(200).json({
            success: true,
            complaint
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function updateComplaint(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const { title, description, categoryId, location, attachmentsToDelete } = req.body;

        const complaint = await Complaint.findById(id);

        if (!complaint) {
            return res.status(404).json({ success: false, message: "Complaint not found" });
        }

        if (complaint.userId.toString() !== userId) {
            const userRole = await Role.findById(req.user.roleId).populate("permissions");
            const hasOverride = userRole?.permissions.some(p => p.name === "complaint:edit_any");
            
            if (!hasOverride) {
                return res.status(403).json({ success: false, message: "Not authorized to update this complaint" });
            }
        }

        let parsedLocation = complaint.location;
        if (location) {
            try {
                parsedLocation = typeof location === "string" ? JSON.parse(location) : location;
            } catch (err) {
                console.error("Failed to parse location:", err);
            }
        }

        const files = req.files || req.files?.attachments || [];
        for (const file of files) {
            try {
                const uploadResult = await uploadFile(file.path);
                complaint.attachments.push({
                    attachmentUrl: uploadResult.secure_url,
                    attachmentPublicId: uploadResult.public_id
                });
                await fs.unlink(file.path);
            } catch (uploadError) {
                console.error(`Failed to upload attachment ${file.path}:`, uploadError);
                return res.status(500).json({ success: false, message: "Failed to upload new attachments." });
            }
        }

        if (attachmentsToDelete) {
            let deleteList = [];
            try {
                deleteList = typeof attachmentsToDelete === "string" ? JSON.parse(attachmentsToDelete) : attachmentsToDelete;
            } catch (e) {
                console.error("Failed to parse attachmentsToDelete list", e);
            }

            if (Array.isArray(deleteList)) {
                for (const publicId of deleteList) {
                    try {
                        await deleteFilefromCloudinary(publicId);
                        complaint.attachments = complaint.attachments.filter(
                            att => att.attachmentPublicId !== publicId
                        );
                    } catch (err) {
                        console.error(`Failed to delete old attachment ${publicId} from Cloudinary:`, err);
                    }
                }
            }
        }

        complaint.title = title || complaint.title;
        complaint.description = description || complaint.description;
        complaint.categoryId = categoryId || complaint.categoryId;
        complaint.location = parsedLocation;

        await complaint.save();

        return res.status(200).json({
            success: true,
            message: "Complaint updated successfully",
            complaint
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

async function deleteComplaint(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const complaint = await Complaint.findById(id);

        if (!complaint) {
            return res.status(404).json({ success: false, message: "Complaint not found" });
        }

        if (complaint.userId.toString() !== userId) {
             const userRole = await Role.findById(req.user.roleId).populate("permissions");
             const hasOverride = userRole?.permissions.some(p => p.name === "complaint:delete_any");
             
             if (!hasOverride) {
                 return res.status(403).json({ success: false, message: "Not authorized to delete this complaint" });
             }
        }

        if (complaint.attachments && complaint.attachments.length > 0) {
            for (const attachment of complaint.attachments) {
                try {
                    await deleteFilefromCloudinary(attachment.attachmentPublicId);
                } catch (err) {
                    console.error(`Failed to delete attachment ${attachment.attachmentPublicId} from Cloudinary:`, err);
                }
            }
        }

        await Complaint.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Complaint deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error", error: error.message });
    }
}

module.exports = {
    addComplaint,
    getComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint
};