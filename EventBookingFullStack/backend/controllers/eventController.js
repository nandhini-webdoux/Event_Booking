
const { readData, writeData } = require("../utils/fileStore");

// GET ALL EVENTS
async function getAllEvents(req, res) {
    try {
        const events = await readData("events.json");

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

        const events = await readData("events.json");

        const event = events.find(item => item.id === id);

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
        const { title, category, date, location, price, seatsLeft } = req.body;

        const events = await readData("events.json");

        const newEvent = {
            id: Date.now(),
            title: title.trim(),
            category: category.trim(),
            date,
            location: location.trim(),
            price,
            seatsLeft
        };

        events.push(newEvent);

        await writeData("events.json", events);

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

        const { title, category, date, location, price, seatsLeft } = req.body;

        const events = await readData("events.json");

        const eventIndex = events.findIndex(item => item.id === id);

        if (eventIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const updatedEvent = {
            id,
            title: title.trim(),
            category: category.trim(),
            date,
            location: location.trim(),
            price,
            seatsLeft
        };

        events[eventIndex] = updatedEvent;

        await writeData("events.json", events);

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            event: updatedEvent
        });

    } catch (error) {
        console.error("Update event error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}


// DELETE EVENT
async function deleteEvent(req, res) {
    try {
        const id = Number(req.params.id);

        const events = await readData("events.json");

        const eventIndex = events.findIndex(item => item.id === id);

        if (eventIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const deletedEvent = events[eventIndex];

        const updatedEvents = events.filter(item => item.id !== id);

        await writeData("events.json", updatedEvents);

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
