const { readData, writeData } = require("../utils/fileStore");

async function getCategories(req, res) {
  try {
    const categories = await readData("categories.json");
    return res.status(200).json({ success: true, categories });
  } catch (error) {
    console.error("Get categories error:", error);
    return res.status(500).json({ success: false, message: "Unable to fetch categories" });
  }
}

async function addCategory(req, res) {
  try {
    const name = String(req.body?.name || "").trim();
    if (!name) return res.status(400).json({ success: false, message: "Category name is required" });
    const categories = await readData("categories.json");
    const exists = categories.some(item => item.toLowerCase() === name.toLowerCase());
    if (exists) return res.status(409).json({ success: false, message: "Category already exists" });
    categories.push(name);
    await writeData("categories.json", categories);
    return res.status(201).json({ success: true, message: "Category added successfully", categories });
  } catch (error) {
    console.error("Add category error:", error);
    return res.status(500).json({ success: false, message: "Unable to add category" });
  }
}

module.exports = { getCategories, addCategory };
