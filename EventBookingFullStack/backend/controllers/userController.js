
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// =====================================
// GET USER PROFILE
// =====================================
async function getProfile(req, res) {
    try {
        const userId = Number(req.session.user.id);

        // Find the logged-in user in MongoDB
        const user = await User.findOne({ id: userId }).lean();

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}


// =====================================
// UPDATE USER PROFILE
// =====================================
async function updateProfile(req, res) {
    try {
        const { name, phone } = req.body;
        const userId = Number(req.session.user.id);

        // Validate input
        if (typeof name !== "string" || typeof phone !== "string") {
            return res.status(400).json({
                success: false,
                message: "Name and phone are required"
            });
        }

        // Update user in MongoDB
        const user = await User.findOneAndUpdate(
            { id: userId },
            {
                $set: {
                    name: name.trim(),
                    phone: phone.trim()
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Update session with the latest profile information
        req.session.user.name = user.name;
        req.session.user.phone = user.phone;

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Update profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}


// =====================================
// CHANGE PASSWORD
// =====================================
async function changePassword(req, res) {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = Number(req.session.user.id);

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required"
            });
        }

        // Find user in MongoDB
        const user = await User.findOne({ id: userId });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Compare entered current password with stored hashed password
        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password in MongoDB
        await User.findOneAndUpdate(
            { id: userId },
            {
                $set: {
                    password: hashedPassword
                }
            },
            {
                runValidators: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change password error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}


module.exports = {
    getProfile,
    updateProfile,
    changePassword
};
