
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        id: {
            type: Number,
            required: true,
            unique: true
        },
        userId: {
            type: Number,
            required: true
        },
        userEmail: {
            type: String,
            required: true
        },
        eventId: {
            type: Number,
            required: true
        },
        eventTitle: {
            type: String,
            required: true
        },
        date: {
            type: String,
            required: true
        },
        seats: {
            type: Number,
            required: true,
            min: 1
        },
        amount: {
            type: Number,
            required: true,
            min: 0
        },
        specialNote: {
            type: String,
            default: ""
        },
        status: {
            type: String,
            required: true
        },
        bookedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Booking", bookingSchema);
