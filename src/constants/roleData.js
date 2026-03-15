const permData = require("./permData");

const roleData = [
  {
    name: "admin",
    permissions: permData.map(p => p.name)
  },
  {
    name: "moderator",
    permissions: [
      "view_all_users", 
      "ban_user",
      "category:read",
      "complaint:create", 
      "complaint:view_own", 
      "complaint:edit_own", 
      "complaint:delete_own",
      "complaint:view_public",
      "complaint:view_all", 
      "complaint:moderate", 
      "complaint:hide", 
      "complaint:unhide", 
      "complaint:pin",
      "report:create", 
      "report:view", 
      "report:resolve",
      "attachment:upload", 
      "attachment:delete_own",
      "comment:create", 
      "comment:delete_own", 
      "comment:delete_any", 
      "comment:moderate"
    ]
  },
  {
    name: "user",
    permissions: [
      "category:read",
      "complaint:create", 
      "complaint:view_own", 
      "complaint:edit_own", 
      "complaint:delete_own",
      "complaint:view_public",
      "report:create",
      "attachment:upload", 
      "attachment:delete_own",
      "comment:create", 
      "comment:delete_own"
    ]
  }
];

module.exports = roleData;
