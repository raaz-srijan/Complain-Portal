const express = require('express');
const router = express.Router();

const { 
  addCat, 
  updateCat, 
  deleteCat, 
  getCategories, 
  getCategoryById, 
  getCategoriesForMod 
} = require("../controllers/categoryController");

const { 
  authenticate, 
  authorizePermissions, 
  requireRole 
} = require("../middlewares/authMiddleware");

router.post('/', authenticate, authorizePermissions("category:create"), addCat);
router.put('/:catId', authenticate, authorizePermissions("category:update"), updateCat);
router.delete('/:catId', authenticate, authorizePermissions("category:delete"), deleteCat);

router.get('/mod', authenticate, requireRole("admin", "moderator"), getCategoriesForMod);
router.get('/mod/:catId', authenticate, requireRole("admin", "moderator"), getCategoriesForMod);

router.get('/', authenticate, authorizePermissions("category:read"), getCategories);
router.get('/:catId', authenticate, authorizePermissions("category:read"), getCategoryById);

module.exports = router;