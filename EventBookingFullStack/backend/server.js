
require("dotenv").config();

const connectToDatabase = require("./database/connection-manager");
const app = require("./app");

const PORT = process.env.PORT || 5000;

const serverStart = async () => {
    try {
        await connectToDatabase();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

serverStart();
