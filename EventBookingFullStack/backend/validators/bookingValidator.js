
const { body, param } = require("express-validator");

const bookingValidator = [
    body("eventId")
        .isInt({ min: 1 })
        .withMessage("Valid event ID is required")
        .toInt(),

    body("seats")
        .isInt({ min: 1 })
        .withMessage("At least one seat must be booked")
        .toInt(),

    body("specialNote")
        .optional()
        .isString()
        .withMessage("Special note must be text")
        .trim()
];

const bookingIdValidator = [
    param("id")
        .isInt({ min: 1 })
        .withMessage("Invalid booking ID")
];

module.exports = {
    bookingValidator,
    bookingIdValidator
};
