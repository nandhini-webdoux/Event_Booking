
const { body } = require("express-validator");

const signupValidator = [
    // Name validation
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required")
        .bail()
        .isLength({ min: 3 })
        .withMessage("Name must contain at least 3 characters"),

    // Email validation
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .bail()
        .isEmail()
        .withMessage("Please enter a valid email"),

    // Phone validation
    body("phone")
        .trim()
        .notEmpty()
        .withMessage("Phone number is required")
        .bail()
        .isMobilePhone("en-IN")
        .withMessage("Please enter a valid Indian phone number"),

    // Password validation
    body("password")
        .notEmpty()
        .withMessage("Password is required")
        .bail()
        .isLength({ min: 8 })
        .withMessage("Password must contain at least 8 characters"),

    // Confirm password validation
    body("confirmPassword")
        .notEmpty()
        .withMessage("Confirm password is required")
        .bail()
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error("Passwords do not match");
            }

            return true;
        }),

    // Terms validation
    body("termsAccepted")
        .custom((value) => value === true)
        .withMessage("Please accept the Terms and Conditions")
];
const loginValidator = [
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .bail()
        .isEmail()
        .withMessage("Please enter a valid email"),

    body("password")
        .notEmpty()
        .withMessage("Password is required")
];

const changePasswordValidator = [
    body("currentPassword")
        .notEmpty()
        .withMessage("Current password is required"),

    body("newPassword")
        .isLength({ min: 8 })
        .withMessage("New password must contain at least 8 characters")
        .matches(/[A-Z]/)
        .withMessage("New password must contain an uppercase letter")
        .matches(/[a-z]/)
        .withMessage("New password must contain a lowercase letter")
        .matches(/[0-9]/)
        .withMessage("New password must contain a number")
];


module.exports = { signupValidator,loginValidator,changePasswordValidator };
