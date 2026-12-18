
const Event = require("../models/Event");

// GET ALL EVENTS
async function getAllEvents(req, res) {
    try {
        const events = await Event.find().lean();

        return res.status(200).json({
            success: true,
            message: "Events fetched successfully",
            events
        });

    } catch (error) {
        console.error("Get events error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}

// GET EVENT BY ID
async function getEventById(req, res) {
    try {
        const id = Number(req.params.id);

        const event = await Event.findOne({ id }).lean();

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event fetched successfully",
            event
        });

    } catch (error) {
        console.error("Get event error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}

// ADD EVENT
async function addEvent(req, res) {
    try {
        const {
            title,
            category,
            date,
            location,
            price,
            seatsLeft
        } = req.body;

        const newEvent = await Event.create({
            id: Date.now(),
            title: title.trim(),
            category: category.trim(),
            date,
            location: location.trim(),
            price,
            seatsLeft
        });

        return res.status(201).json({
            success: true,
            message: "Event added successfully",
            event: newEvent
        });

    } catch (error) {
        console.error("Add event error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}

// UPDATE EVENT

async function updateEvent(req, res) {
    try {
        const id = Number(req.params.id);

        const allowedFields = [
            "title",
            "category",
            "date",
            "location",
            "price",
            "seatsLeft"
        ];

        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] =
                    typeof req.body[field] === "string"
                        ? req.body[field].trim()
                        : req.body[field];
            }
        });

        const updatedEvent = await Event.findOneAndUpdate(
            { id },
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedEvent) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            event: updatedEvent
        });

    } catch (error) {
        console.error("Update event error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}


// DELETE EVENT
async function deleteEvent(req, res) {
    try {
        const id = Number(req.params.id);

        const deletedEvent = await Event.findOneAndDelete({ id });

        if (!deletedEvent) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            event: deletedEvent
        });

    } catch (error) {
        console.error("Delete event error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}

module.exports = {
    getAllEvents,
    getEventById,
    addEvent,
    updateEvent,
    deleteEvent
};
