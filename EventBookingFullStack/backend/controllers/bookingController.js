
const { readData, writeData } = require("../utils/fileStore");

// CREATE BOOKING
async function createBooking(req, res) {
    try {
        const { eventId, seats, specialNote = "" } = req.body;

        const events = await readData("events.json");
        const bookings = await readData("bookings.json");

        const event = events.find(item => item.id === Number(eventId));

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        if (event.seatsLeft < seats) {
            return res.status(400).json({
                success: false,
                message: "Not enough seats available"
            });
        }

        const newBooking = {
            id: Date.now(),
            userId: req.session.user.id,
            userEmail: req.session.user.email,
            eventId: event.id,
            eventTitle: event.title,
            date: event.date,
            seats,
            amount: event.price * seats,
            specialNote,
            status: "confirmed",
            bookedAt: new Date().toISOString()
        };

        event.seatsLeft -= seats;

        bookings.push(newBooking);

        await writeData("events.json", events);
        await writeData("bookings.json", bookings);

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking: newBooking
        });

    } catch (error) {
        console.error("Create booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}


// GET MY BOOKINGS
async function getMyBookings(req, res) {
    try {
        const bookings = await readData("bookings.json");

        const myBookings = bookings.filter(
            booking => booking.userId === req.session.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Your bookings fetched successfully",
            bookings: myBookings
        });

    } catch (error) {
        console.error("Get my bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}


// GET ALL BOOKINGS (ADMIN)
async function getAllBookings(req, res) {
    try {
        const bookings = await readData("bookings.json");

        return res.status(200).json({
            success: true,
            message: "All bookings fetched successfully",
            bookings
        });

    } catch (error) {
        console.error("Get all bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}


// UPDATE BOOKING
async function updateBooking(req, res) {
    try {
        const id = Number(req.params.id);
        const { seats, specialNote = "" } = req.body;

        const bookings = await readData("bookings.json");
        const events = await readData("events.json");

        const bookingIndex = bookings.findIndex(
            booking => booking.id === id
        );

        if (bookingIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        const booking = bookings[bookingIndex];

        if (booking.userId !== req.session.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot update another user's booking"
            });
        }

        if (booking.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled bookings cannot be updated"
            });
        }

        const event = events.find(
            item => item.id === booking.eventId
        );

        if (!event) {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const seatDifference = seats - booking.seats;

        if (seatDifference > event.seatsLeft) {
            return res.status(400).json({
                success: false,
                message: "Not enough seats available"
            });
        }

        event.seatsLeft -= seatDifference;

        booking.seats = seats;
        booking.amount = event.price * seats;
        booking.specialNote = specialNote;

        await writeData("events.json", events);
        await writeData("bookings.json", bookings);

        return res.status(200).json({
            success: true,
            message: "Booking updated successfully",
            booking
        });

    } catch (error) {
        console.error("Update booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}


// CANCEL BOOKING
async function cancelBooking(req, res) {
    try {
        const id = Number(req.params.id);

        const bookings = await readData("bookings.json");
        const events = await readData("events.json");

        const booking = bookings.find(
            item => item.id === id
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.userId !== req.session.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot cancel another user's booking"
            });
        }

        if (booking.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Booking is already cancelled"
            });
        }

        const event = events.find(
            item => item.id === booking.eventId
        );

        if (event) {
            event.seatsLeft += booking.seats;
        }

        booking.status = "cancelled";

        await writeData("events.json", events);
        await writeData("bookings.json", bookings);

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            booking
        });

    } catch (error) {
        console.error("Cancel booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}
// ADMIN CANCEL BOOKING
async function adminCancelBooking(req, res) {
    try {
        const { id } = req.params;

        const bookings = await readData("bookings.json");
        const events = await readData("events.json");

        const booking = bookings.find(
            item => item.id === Number(id)
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Booking is already cancelled"
            });
        }

        const event = events.find(
            item => item.id === booking.eventId
        );

        if (event) {
            event.seatsLeft += booking.seats;
        }

        booking.status = "cancelled";

        await writeData("bookings.json", bookings);
        await writeData("events.json", events);

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully by admin",
            booking
        });

    } catch (error) {
        console.error("Admin cancel booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}


module.exports = {
    createBooking,
    getMyBookings,
    getAllBookings,
    updateBooking,
    cancelBooking,
    adminCancelBooking
};
