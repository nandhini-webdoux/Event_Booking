
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

// CREATE BOOKING
async function createBooking(req, res) {
    const session = await mongoose.startSession();

    try {
        const { eventId, seats, specialNote = "" } = req.body;

        const eventNumericId = Number(eventId);
        const seatCount = Number(seats);

        if (!Number.isInteger(seatCount) || seatCount < 1) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid number of seats"
            });
        }

        let newBooking;

        await session.withTransaction(async () => {
            const event = await Event.findOneAndUpdate(
                {
                    id: eventNumericId,
                    seatsLeft: { $gte: seatCount }
                },
                {
                    $inc: { seatsLeft: -seatCount }
                },
                {
                    new: true,
                    session
                }
            );

            if (!event) {
                const existingEvent = await Event.findOne({
                    id: eventNumericId
                }).session(session);

                if (!existingEvent) {
                    throw new Error("EVENT_NOT_FOUND");
                }

                throw new Error("NOT_ENOUGH_SEATS");
            }

            const createdBookings = await Booking.create(
                [{
                    id: Date.now(),
                    userId: req.session.user.id,
                    userEmail: req.session.user.email,
                    eventId: event.id,
                    eventTitle: event.title,
                    date: event.date,
                    seats: seatCount,
                    amount: event.price * seatCount,
                    specialNote,
                    status: "confirmed",
                    bookedAt: new Date()
                }],
                { session }
            );

            newBooking = createdBookings[0];
        });

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking: newBooking
        });

    } catch (error) {
        console.error("Create booking error:", error);

        if (error.message === "EVENT_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        if (error.message === "NOT_ENOUGH_SEATS") {
            return res.status(400).json({
                success: false,
                message: "Not enough seats available"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });

    } finally {
        await session.endSession();
    }
}


// GET MY BOOKINGS
async function getMyBookings(req, res) {
    try {
        const myBookings = await Booking.find({
            userId: Number(req.session.user.id)
        }).lean();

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
        const bookings = await Booking.find().lean();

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
    const session = await mongoose.startSession();

    try {
        const id = Number(req.params.id);
        const { seats, specialNote = "" } = req.body;
        const seatCount = Number(seats);

        if (!Number.isInteger(seatCount) || seatCount < 1) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid number of seats"
            });
        }

        let updatedBooking;

        await session.withTransaction(async () => {
            const booking = await Booking.findOne({ id }).session(session);

            if (!booking) {
                throw new Error("BOOKING_NOT_FOUND");
            }

            if (booking.userId !== Number(req.session.user.id)) {
                throw new Error("NOT_BOOKING_OWNER");
            }

            if (booking.status === "cancelled") {
                throw new Error("BOOKING_CANCELLED");
            }

            const event = await Event.findOne({
                id: booking.eventId
            }).session(session);

            if (!event) {
                throw new Error("EVENT_NOT_FOUND");
            }

            const seatDifference = seatCount - booking.seats;

            if (seatDifference > 0) {
                const updatedEvent = await Event.findOneAndUpdate(
                    {
                        id: event.id,
                        seatsLeft: { $gte: seatDifference }
                    },
                    {
                        $inc: { seatsLeft: -seatDifference }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!updatedEvent) {
                    throw new Error("NOT_ENOUGH_SEATS");
                }
            } else if (seatDifference < 0) {
                await Event.updateOne(
                    { id: event.id },
                    { $inc: { seatsLeft: -seatDifference } },
                    { session }
                );
            }

            updatedBooking = await Booking.findOneAndUpdate(
                { id },
                {
                    $set: {
                        seats: seatCount,
                        amount: event.price * seatCount,
                        specialNote
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );
        });

        return res.status(200).json({
            success: true,
            message: "Booking updated successfully",
            booking: updatedBooking
        });

    } catch (error) {
        console.error("Update booking error:", error);

        const errors = {
            BOOKING_NOT_FOUND: [404, "Booking not found"],
            NOT_BOOKING_OWNER: [403, "You cannot update another user's booking"],
            BOOKING_CANCELLED: [400, "Cancelled bookings cannot be updated"],
            EVENT_NOT_FOUND: [404, "Event not found"],
            NOT_ENOUGH_SEATS: [400, "Not enough seats available"]
        };

        if (errors[error.message]) {
            const [status, message] = errors[error.message];

            return res.status(status).json({
                success: false,
                message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });

    } finally {
        await session.endSession();
    }
}


// CANCEL BOOKING
async function cancelBooking(req, res) {
    const session = await mongoose.startSession();

    try {
        const id = Number(req.params.id);

        let cancelledBooking;

        await session.withTransaction(async () => {
            const booking = await Booking.findOne({ id }).session(session);

            if (!booking) {
                throw new Error("BOOKING_NOT_FOUND");
            }

            if (booking.userId !== Number(req.session.user.id)) {
                throw new Error("NOT_BOOKING_OWNER");
            }

            if (booking.status === "cancelled") {
                throw new Error("BOOKING_ALREADY_CANCELLED");
            }

            await Event.updateOne(
                { id: booking.eventId },
                { $inc: { seatsLeft: booking.seats } },
                { session }
            );

            cancelledBooking = await Booking.findOneAndUpdate(
                { id, status: { $ne: "cancelled" } },
                { $set: { status: "cancelled" } },
                {
                    new: true,
                    session
                }
            );
        });

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            booking: cancelledBooking
        });

    } catch (error) {
        console.error("Cancel booking error:", error);

        const errors = {
            BOOKING_NOT_FOUND: [404, "Booking not found"],
            NOT_BOOKING_OWNER: [403, "You cannot cancel another user's booking"],
            BOOKING_ALREADY_CANCELLED: [400, "Booking is already cancelled"]
        };

        if (errors[error.message]) {
            const [status, message] = errors[error.message];

            return res.status(status).json({
                success: false,
                message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });

    } finally {
        await session.endSession();
    }
}


// ADMIN CANCEL BOOKING
async function adminCancelBooking(req, res) {
    const session = await mongoose.startSession();

    try {
        const id = Number(req.params.id);

        let cancelledBooking;

        await session.withTransaction(async () => {
            const booking = await Booking.findOne({ id }).session(session);

            if (!booking) {
                throw new Error("BOOKING_NOT_FOUND");
            }

            if (booking.status === "cancelled") {
                throw new Error("BOOKING_ALREADY_CANCELLED");
            }

            await Event.updateOne(
                { id: booking.eventId },
                { $inc: { seatsLeft: booking.seats } },
                { session }
            );

            cancelledBooking = await Booking.findOneAndUpdate(
                { id, status: { $ne: "cancelled" } },
                { $set: { status: "cancelled" } },
                {
                    new: true,
                    session
                }
            );
        });

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully by admin",
            booking: cancelledBooking
        });

    } catch (error) {
        console.error("Admin cancel booking error:", error);

        const errors = {
            BOOKING_NOT_FOUND: [404, "Booking not found"],
            BOOKING_ALREADY_CANCELLED: [400, "Booking is already cancelled"]
        };

        if (errors[error.message]) {
            const [status, message] = errors[error.message];

            return res.status(status).json({
                success: false,
                message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });

    } finally {
        await session.endSession();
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
