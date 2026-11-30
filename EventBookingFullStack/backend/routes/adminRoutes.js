const express = require("express");
const router = express.Router();

console.log("Admin routes loaded");
const {
    getDashboardStats,
    getRecentBookings,
    getAllUsers
} = require("../controllers/adminController");

const { isAdmin } = require("../middleware/authMiddleware");

router.get("/stats", isAdmin, getDashboardStats);
router.get("/recent-bookings", isAdmin, getRecentBookings);
router.get("/users", isAdmin, getAllUsers);


module.exports = router;