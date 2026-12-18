
require("dotenv").config({
    path: require("path").join(__dirname, "../.env")
});

const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const connectToDatabase = require("../database/connection-manager");

const User = require("../models/User");
const Event = require("../models/Event");
const Category = require("../models/Category");
const Booking = require("../models/Booking");

const dataFolder = path.join(__dirname, "../data");

const readJSON = (fileName) => {
    const filePath = path.join(dataFolder, fileName);
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
};

const migrateData = async () => {
    try {
        await connectToDatabase();

        const users = readJSON("users.json");
        const events = readJSON("events.json");
        const categories = readJSON("categories.json");
        const bookings = readJSON("bookings.json");

        // Validate booking relationships before inserting
        const userIds = new Set(users.map(user => user.id));
        const eventIds = new Set(events.map(event => event.id));

        const invalidBookings = bookings.filter(
            booking =>
                !userIds.has(booking.userId) ||
                !eventIds.has(booking.eventId)
        );

        if (invalidBookings.length > 0) {
            throw new Error(
                `${invalidBookings.length} bookings reference missing users or events`
            );
        }

        // Prevent accidental duplicate imports
        const existingCounts = await Promise.all([
            User.countDocuments(),
            Event.countDocuments(),
            Category.countDocuments(),
            Booking.countDocuments()
        ]);

        if (existingCounts.some(count => count > 0)) {
            throw new Error(
                "Migration stopped: one or more collections already contain data."
            );
        }

        // Insert users without changing existing password hashes
        await User.insertMany(users);

        // Insert events
        await Event.insertMany(events);

        // Convert category strings into documents
        const categoryDocuments = categories.map(name => ({ name }));
        await Category.insertMany(categoryDocuments);

        // Insert bookings and preserve original booking dates
        await Booking.insertMany(
            bookings.map(booking => ({
                ...booking,
                bookedAt: new Date(booking.bookedAt)
            }))
        );

        console.log("Migration completed successfully!");

        console.log("Users imported:", await User.countDocuments());
        console.log("Events imported:", await Event.countDocuments());
        console.log("Categories imported:", await Category.countDocuments());
        console.log("Bookings imported:", await Booking.countDocuments());

    } catch (error) {
        console.error("Migration failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

migrateData();
