const express = require("express");
const router = express.Router();
const { body } = require("express-validator");

const {
  changePasswordValidator,
} = require("../validators/authValidator");

const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/userController");

const { isAuthenticated } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validationMiddleware");
const { readUsers, writeUsers } = require("../data/usersStore"); // adjust path if needed

// Allow only admin users to manage all users / status
function isAdmin(req, res, next) {
  const role = String(req.session?.user?.role || req.user?.role || "")
    .trim()
    .toLowerCase();

  if (role !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  return next();
}

// Profile update validation
const profileValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 3 })
    .withMessage("Name must contain at least 3 characters"),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .isMobilePhone("en-IN")
    .withMessage("Enter a valid Indian mobile number"),
];

// GET /users -> list all accounts for AdminPage
router.get("/", isAuthenticated, isAdmin, async (req, res) => {
  try {
    const users = await readUsers();
    const safeUsers = users
      .map(({ password, ...rest }) => ({
        ...rest,
        isActive:
          typeof rest.isActive === "boolean"
            ? rest.isActive
            : String(rest.status || "active").toLowerCase() !== "deactivated",
        status:
          rest.status ||
          (rest.isActive === false ? "deactivated" : "active"),
      }));

    return res.json({ users: safeUsers });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load users." });
  }
});

// Shared handler for activating / deactivating a user in users.json
async function updateUserStatusHandler(req, res) {
  try {
    const { id } = req.params;
    const users = await readUsers();

    const index = users.findIndex((u) => String(u.id) === String(id));
    if (index === -1) {
      return res.status(404).json({ message: "User not found." });
    }

    const current = users[index];

    if (String(current.role || '').trim().toLowerCase() === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin accounts cannot be activated or deactivated here.',
      });
    }

    const currentActive =
      typeof current.isActive === "boolean"
        ? current.isActive
        : String(current.status || "active").toLowerCase() !== "deactivated";

    let nextActive;
    if (typeof req.body?.isActive === "boolean") {
      nextActive = req.body.isActive;
    } else if (typeof req.body?.status === "string") {
      nextActive = req.body.status.trim().toLowerCase() !== "deactivated";
    } else {
      nextActive = !currentActive;
    }

    const nextStatus = nextActive ? "active" : "deactivated";

    users[index] = {
      ...current,
      isActive: nextActive,
      status: nextStatus,
    };

    await writeUsers(users);

    const { password, ...safeUser } = users[index];
    return res.json({
      message: `User ${nextActive ? "activated" : "deactivated"} successfully.`,
      user: safeUser,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update user status." });
  }
}

// PATCH /users/:id/status and PATCH /users/:id
router.patch("/:id/status", isAuthenticated, isAdmin, updateUserStatusHandler);
router.patch("/:id", isAuthenticated, isAdmin, updateUserStatusHandler);

router.get("/profile", isAuthenticated, getProfile);

router.put(
  "/profile",
  isAuthenticated,
  profileValidator,
  validateRequest,
  updateProfile
);

router.put(
  "/change-password",
  isAuthenticated,
  changePasswordValidator,
  validateRequest,
  changePassword
);

module.exports = router;