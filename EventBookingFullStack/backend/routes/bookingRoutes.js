const express = require("express");
const router = express.Router();

const {
    createBooking,
    getMyBookings,
    getAllBookings,
    updateBooking,
    cancelBooking,
    adminCancelBooking
} = require("../controllers/bookingController");

const { isAuthenticated, isAdmin } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validationMiddleware");
const {
    bookingValidator,
    bookingIdValidator
} = require("../validators/bookingValidator");

// USER ROUTES
router.post("/", isAuthenticated, bookingValidator, validateRequest, createBooking);
router.get("/my", isAuthenticated, getMyBookings);
router.put("/:id", isAuthenticated, bookingIdValidator, bookingValidator.slice(1), validateRequest, updateBooking);

router.delete("/:id", isAuthenticated, bookingIdValidator, validateRequest, cancelBooking);

// ADMIN ROUTES
router.delete("/admin/:id", isAdmin, bookingIdValidator, validateRequest, adminCancelBooking);
router.get("/", isAdmin, getAllBookings);

module.exports = router;