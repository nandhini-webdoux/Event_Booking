
const mongoose = require("mongoose");

const connectToDatabase = async () => {
    try {
        mongoose.connection.on("connected", () => {
            console.log("MongoDB connected successfully");
        });

        mongoose.connection.on("error", (error) => {
            console.error("MongoDB connection error:", error);
        });

        await mongoose.connect(process.env.MONGO_URI);
        
        console.log("Connected to DB:", mongoose.connection.name, "on host:", mongoose.connection.host);

        console.log("Database connection established");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        throw error;
    }
};

module.exports = connectToDatabase;
