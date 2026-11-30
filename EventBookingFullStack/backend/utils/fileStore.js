const fs = require("fs").promises;
const path = require("path");

const dataFolder = path.join(__dirname, "..", "data");

async function readData(fileName) {
    const filePath = path.join(dataFolder, fileName);

    console.log("Reading file:", filePath);

    const data = await fs.readFile(filePath, "utf8");

    console.log("File content:", data);

    if (!data.trim()) {
        return [];
    }

    return JSON.parse(data);
}

async function writeData(fileName, data) {
    const filePath = path.join(dataFolder, fileName);

    try {
        console.log("Saving file:", filePath);
        console.log("Data received:", JSON.stringify(data, null, 4));

        await fs.writeFile(
            filePath,
            JSON.stringify(data, null, 4),
            "utf8"
        );

        console.log("File saved successfully!");
    } catch (error) {
        console.error("File writing error:", error);
        throw error;
    }
}

module.exports = { readData, writeData };