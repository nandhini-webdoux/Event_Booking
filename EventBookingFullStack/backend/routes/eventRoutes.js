
const express = require("express");
const router = express.Router();

const {
    getAllEvents,
    getEventById,
    addEvent,
    updateEvent,
    deleteEvent
} = require("../controllers/eventController");

const { isAdmin } = require("../middleware/authMiddleware");

const validateRequest = require("../middleware/validationMiddleware");

const {
    eventValidator,
    eventIdValidator
} = require("../validators/eventValidator");


// USER AND ADMIN ROUTES

router.get("/", getAllEvents);

router.get(
    "/:id",
    eventIdValidator,
    validateRequest,
    getEventById
);


// ADMIN ONLY ROUTES

router.post(
    "/",
    isAdmin,
    eventValidator,
    validateRequest,
    addEvent
);

// FULL UPDATE - all fields required
router.put(
    "/:id",
    isAdmin,
    eventIdValidator,
    eventValidator,
    validateRequest,
    updateEvent
);

// PARTIAL UPDATE - only provided fields
router.patch(
    "/:id",
    isAdmin,
    eventIdValidator,
    validateRequest,
    updateEvent
);

router.delete(
    "/:id",
    isAdmin,
    eventIdValidator,
    validateRequest,
    deleteEvent
);

module.exports = router;
