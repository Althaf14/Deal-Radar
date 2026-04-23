const mongoose = require('mongoose');

/**
 * AuditLog Schema
 * ACADEMIC NOTE: Audit Logging
 * Maintaining an immutable audit trail is a core principle of IT governance and
 * compliance (e.g., ISO 27001). Every privileged admin action is recorded here,
 * providing accountability, traceability, and a forensic history of system changes.
 */
const auditLogSchema = new mongoose.Schema({
    action: {
        type: String,
        required: true,
        // e.g., 'BLOCK_SHOP', 'UNBLOCK_SHOP', 'DELETE_REVIEW', 'DELETE_USER', 'CHANGE_USER_ROLE'
    },
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    adminName: {
        type: String,
        required: true,
    },
    targetType: {
        type: String,
        enum: ['User', 'Shop', 'Deal', 'Review'],
        required: true,
    },
    targetId: {
        type: String, // ObjectId as string for flexibility
        required: true,
    },
    details: {
        type: String, // Human-readable description of what happened
        default: '',
    },
    ip: {
        type: String,
        default: 'unknown',
    },
}, {
    timestamps: true, // Adds createdAt and updatedAt automatically
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
