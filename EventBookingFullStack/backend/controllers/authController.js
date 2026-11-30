const { readData, writeData } = require("../utils/fileStore");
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

// User Signup
async function signup(req, res) {
    console.log("Signup controller reached");
    try {
        const { name, email, phone, password } = req.body;
        console.log("Signup data received:", email);

        const users = await readData("users.json");
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = users.find(
            user => String(user.email || "").trim().toLowerCase() === normalizedEmail
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = {
            id: Date.now(),
            name: name.trim(),
            email: normalizedEmail,
            phone: phone.trim(),
            password: hashedPassword,
            role: "user",
            status: "active",
            isActive: true
        };

        users.push(newUser);
        await writeData("users.json", users);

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

        return res.status(500).json({
            success: false,
            message: "Something went wrong during signup"
        });
    }
}

// User and Admin Login
async function login(req, res) {
    try {
        const { email, password } = req.body;

        const users = await readData("users.json");
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = users.find(
            user => String(user.email || "").trim().toLowerCase() === normalizedEmail
        );

        if (!existingUser) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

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

        // Block deactivated accounts before starting a session
        if (isUserDeactivated(existingUser)) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated. Please contact an administrator."
            });
        }

        const statusFields = normalizeStatusFields(existingUser);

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

async function getCurrentUser(req, res) {
    try {
        if (!req.session.user) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        const users = await readData("users.json");
        const freshUser = users.find(
            u =>
                String(u.id) === String(req.session.user.id) ||
                String(u.email || "").trim().toLowerCase() ===
                    String(req.session.user.email || "").trim().toLowerCase()
        );

        const activeSource = freshUser || req.session.user;
        const statusFields = normalizeStatusFields(activeSource);

        const sessionUser = {
            id: activeSource.id,
            name: activeSource.name,
            email: activeSource.email,
            phone: activeSource.phone,
            role: String(activeSource.role || "user").trim().toLowerCase(),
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

module.exports = { signup, login, logout, getCurrentUser };