const { readData, writeData } = require("./utils/fileStore");

async function testFileStore() {
    try {
        const users = await readData("users.json");

        console.log("Existing users:", users);

        await writeData("users.json", users);

        console.log("Data saved successfully!");

        const updatedUsers = await readData("users.json");

        console.log("Updated users:", updatedUsers);

    } catch (error) {
        console.log("Error:", error.message);
    }
}

testFileStore();