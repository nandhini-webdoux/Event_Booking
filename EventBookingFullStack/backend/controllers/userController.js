
const { readData, writeData } = require("../utils/fileStore");
const bcrypt = require("bcryptjs");
// GET USER PROFILE
async function getProfile(req, res) {
    try {
        const users = await readData("users.json");

        const user = users.find(
            item => item.id === req.session.user.id
        );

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

// UPDATE USER PROFILE
async function updateProfile(req, res) {
    try {
        const { name, phone } = req.body;

        const users = await readData("users.json");

        const user = users.find(
            item => item.id === req.session.user.id
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.name = name.trim();
        user.phone = phone.trim();

        await writeData("users.json", users);

        // Update session details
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


async function changePassword(req, res) {
    try {
        const { currentPassword, newPassword } = req.body;

        const users = await readData("users.json");

        const user = users.find(
            item => item.id === req.session.user.id
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Verify current password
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

        // Hash new password
        user.password = await bcrypt.hash(newPassword, 10);

        await writeData("users.json", users);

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


module.exports = { getProfile, updateProfile, changePassword };
