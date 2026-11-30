require("dotenv").config();

const { readData, writeData } = require("../utils/fileStore");
const bcrypt = require("bcryptjs");

async function createAdmin() {
    try {
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD } = process.env;

        // Check whether admin details are provided
        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PHONE || !ADMIN_PASSWORD) {
            console.log("Please provide all admin details in .env");
            return;
        }

        const users = await readData("users.json");

        const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();

        // Check whether email already exists
        const existingUser = users.find(
            user => user.email === normalizedEmail
        );

        if (existingUser) {
            console.log("This email is already registered. Use a different email.");
            return;
        }

        // Hash admin password
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

        // Create admin account
        const newAdmin = {
            id: Date.now(),
            name: ADMIN_NAME.trim(),
            email: normalizedEmail,
            phone: ADMIN_PHONE.trim(),
            password: hashedPassword,
            role: "admin"
        };

        users.push(newAdmin);

        await writeData("users.json", users);

        console.log("Admin account created successfully!");
        console.log("Admin email:", newAdmin.email);
        console.log("Admin role:", newAdmin.role);

    } catch (error) {
        console.error("Admin creation error:", error);
    }
}

createAdmin();