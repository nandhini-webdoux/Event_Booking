const express = require("express");
const router = express.Router();
const { getCategories, addCategory } = require("../controllers/categoryController");
const { isAdmin } = require("../middleware/authMiddleware");

router.get("/", getCategories);
router.post("/", isAdmin, addCategory);

module.exports = router;
