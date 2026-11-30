const express = require("express");

const router = express.Router();

const {
    signup,
    login,
    logout,
    getCurrentUser
} = require("../controllers/authController");

const {
    signupValidator,
    loginValidator
} = require("../validators/authValidator");


const { isAuthenticated, isAdmin } =
    require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validationMiddleware");

router.post("/signup", signupValidator, validateRequest, signup);

router.post("/login", loginValidator, validateRequest, login);

router.post("/logout", logout);

router.get("/me", getCurrentUser);

router.get("/protected", isAuthenticated, (req, res) => {
    res.status(200).json({
        success: true,
        message: "You can access this protected route",
        user: req.session.user
    });
});

router.get("/admin-test", isAdmin, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome Admin!",
        user: req.session.user
    });
});

module.exports = router;