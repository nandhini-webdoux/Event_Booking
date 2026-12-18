const mongoose = require('mongoose');
const eventSchema = new mongoose.Schema(
    {id: {
            type: Number,
            required: true,
            unique: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        date: {
            type: String,
            required: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        seatsLeft: {
            type: Number,
            required: true,
            min: 0
        }
    },
    {
        timestamps: true
    }
);
module.exports = mongoose.model('Event', eventSchema);