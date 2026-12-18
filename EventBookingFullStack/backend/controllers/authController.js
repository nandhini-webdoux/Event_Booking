
const User = require("../models/User");
const bcrypt = require("bcryptjs");

function isUserDeactivated(user) {
    if (!user) return false;
    if (user.isActive === false) return true;

    return String(user.status || "").trim().toLowerCase() === "deactivated";
}

function normalizeStatusFields(user) {
    const deactivated = isUserDeactivated(user);

    return {
        isActive: !deactivated,
        status: deactivated
            ? "deactivated"
            : String(user?.status || "active").trim().toLowerCase() || "active"
    };
}

// USER SIGNUP
async function signup(req, res) {
    console.log("Signup controller reached");

    try {
        const { name, email, phone, password } = req.body;

        console.log("Signup data received:", email);

        const normalizedEmail = email.trim().toLowerCase();

        // Check whether email already exists in MongoDB
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user in MongoDB
        const newUser = await User.create({
            id: Date.now(),
            name: name.trim(),
            email: normalizedEmail,
            phone: phone.trim(),
            password: hashedPassword,
            role: "user",
            status: "active",
            isActive: true
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role,
                status: newUser.status,
                isActive: newUser.isActive
            }
        });

    } catch (error) {
        console.error("Signup error:", error);

        // Handle duplicate email or ID
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong during signup"
        });
    }
}

// USER AND ADMIN LOGIN
async function login(req, res) {
    try {
        const { email, password } = req.body;

        const normalizedEmail = email.trim().toLowerCase();

        // Find user in MongoDB
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (!existingUser) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare password with stored bcrypt hash
        const isPasswordValid = await bcrypt.compare(
            password,
            existingUser.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Block deactivated accounts
        if (isUserDeactivated(existingUser)) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated. Please contact an administrator."
            });
        }

        const statusFields = normalizeStatusFields(existingUser);

        // Create session
        req.session.user = {
            id: existingUser.id,
            name: existingUser.name,
            email: existingUser.email,
            phone: existingUser.phone,
            role: String(existingUser.role || "user").trim().toLowerCase(),
            status: statusFields.status,
            isActive: statusFields.isActive
        };

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: req.session.user
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong during login"
        });
    }
}

// USER LOGOUT
async function logout(req, res) {
    try {
        req.session.destroy((error) => {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Unable to logout"
                });
            }

            res.clearCookie("connect.sid", {
                httpOnly: true,
                secure: false,
                sameSite: "lax"
            });

            return res.status(200).json({
                success: true,
                message: "Logout successful"
            });
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong during logout"
        });
    }
}

// GET CURRENT USER
async function getCurrentUser(req, res) {
    try {
        if (!req.session.user) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        // Get latest user details from MongoDB
        const freshUser = await User.findOne({
            id: Number(req.session.user.id)
        }).lean();

        if (!freshUser) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        // Normalize user status
        const statusFields = normalizeStatusFields(freshUser);

        // Block users deactivated after login
        if (!statusFields.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated. Please contact an administrator."
            });
        }

        const sessionUser = {
            id: freshUser.id,
            name: freshUser.name,
            email: freshUser.email,
            phone: freshUser.phone,
            role: String(freshUser.role || "user").trim().toLowerCase(),
            status: statusFields.status,
            isActive: statusFields.isActive
        };

        req.session.user = sessionUser;

        return res.status(200).json({
            success: true,
            message: "User details fetched successfully",
            user: sessionUser
        });

    } catch (error) {
        console.error("Get current user error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}

module.exports = {
    signup,
    login,
    logout,
    getCurrentUser
};
