const permissionData = [
  // Admin & Platform Management
  { name: "manage_platform",          group: "Platform Administration" },
  { name: "manage_users",             group: "Platform Administration" },
  { name: "view_all_users",           group: "Platform Administration" },
  { name: "ban_user",                 group: "Platform Administration" },
  { name: "delete_user",              group: "Platform Administration" },

  // Role & Permission Management
  { name: "manage_roles",             group: "Role & Permission" },
  { name: "assign_roles",             group: "Role & Permission" },
  { name: "manage_permissions",       group: "Role & Permission" },

  // Category Management (since categories are dynamic)
  { name: "category:create",          group: "Category Management" },
  { name: "category:read",            group: "Category Management" },
  { name: "category:update",          group: "Category Management" },
  { name: "category:delete",          group: "Category Management" },
  { name: "category:toggle_active",   group: "Category Management" },

  // Complaint Management – Core
  { name: "complaint:create",         group: "Complaint" },
  { name: "complaint:view_own",       group: "Complaint" },
  { name: "complaint:edit_own",       group: "Complaint" },
  { name: "complaint:delete_own",     group: "Complaint" },

  // Public / Feed Access
  { name: "complaint:view_public",    group: "Public Access" },

  // Moderation & Content Control
  { name: "complaint:view_all",       group: "Moderation" },
  { name: "complaint:moderate",       group: "Moderation" },
  { name: "complaint:hide",           group: "Moderation" },
  { name: "complaint:unhide",         group: "Moderation" },
  { name: "complaint:delete_any",     group: "Moderation" },
  { name: "complaint:pin",            group: "Moderation" },
  { name: "complaint:edit_any",       group: "Moderation" },

  // Reports / Flags (user-submitted abuse reports)
  { name: "report:create",            group: "Reporting" },
  { name: "report:view",              group: "Reporting" },
  { name: "report:resolve",           group: "Reporting" },

  // Attachments / Media
  { name: "attachment:upload",        group: "Media" },
  { name: "attachment:delete_own",    group: "Media" },
  { name: "attachment:delete_any",    group: "Media" },

  // Comments (if you plan to add them later)
  { name: "comment:create",           group: "Comments" },
  { name: "comment:delete_own",       group: "Comments" },
  { name: "comment:delete_any",       group: "Comments" },
  { name: "comment:moderate",         group: "Comments" },

  // Analytics & Stats (optional for future)
  { name: "view_analytics",           group: "Analytics" },
  { name: "view_complaint_stats",     group: "Analytics" },
];

module.exports = permissionData;