const { body, param } = require("express-validator");

const eventValidator = [
    body("title")
        .trim()
        .notEmpty()
        .withMessage("Event title is required"),

    body("category")
        .trim()
        .notEmpty()
        .withMessage("Category is required"),

    body("date")
        .notEmpty()
        .withMessage("Event date is required")
        .bail()
        .isISO8601({ strict: true })
        .withMessage("Enter a valid date"),

    body("location")
        .trim()
        .notEmpty()
        .withMessage("Location is required"),

    body("price")
        .isFloat({ min: 0 })
        .withMessage("Price must be zero or greater")
        .toFloat(),

    body("seatsLeft")
        .isInt({ min: 0 })
        .withMessage("Seats must be zero or greater")
        .toInt()
];

const eventIdValidator = [
    param("id")
        .isInt({ min: 1 })
        .withMessage("Invalid event ID")
];

module.exports = {
    eventValidator,
    eventIdValidator
};