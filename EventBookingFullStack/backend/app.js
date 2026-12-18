const express = require("express");
const cors = require("cors");
const session = require("express-session");


const app = express();

// Trust Render's HTTPS proxy so secure cookies work on deployed HTTPS URLs
app.set("trust proxy", 1);

// Connect to the database
// const serverStart = async () => {
// await connectToDatabase();
// console.log("Database connection established. Starting the server...",mongoose.connection.readyState);
// }

const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.RENDER);

// Middleware 1: Parse incoming JSON data
app.use(express.json());

// Middleware 2: Enable CORS
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "https://event-booking-frontend-wt3v.onrender.com"
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true
}));

// Middleware 3: Configure user sessions
app.use(session({
    secret: process.env.SESSION_SECRET || "eventbooking-local-development-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// // Connect to the database
// const serverStart = async () => {
// await connectToDatabase();
// console.log("Database connection established. Starting the server...",mongoose.connection.readyState);
// }

// Import routes
const authRoutes = require("./routes/authRoutes");

// Use routes
app.use("/api/auth", authRoutes);

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Event Booking API is running"
    });
});

const eventRoutes = require("./routes/eventRoutes");
app.use("/api/events", eventRoutes);

const categoryRoutes = require("./routes/categoryRoutes");
app.use("/api/categories", categoryRoutes);

const bookingRoutes = require("./routes/bookingRoutes");
app.use("/api/bookings", bookingRoutes);

const userRoutes = require("./routes/userRoutes");
app.use("/api/users", userRoutes);

console.log("Loading admin routes...");

const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);

// Export app
module.exports = app;