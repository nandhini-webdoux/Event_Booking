
const Category = require("../models/Category");

// =====================================
// GET ALL CATEGORIES
// =====================================
async function getCategories(req, res) {
    try {
        // Fetch all categories from MongoDB
        const categories = await Category.find()
            .sort({ name: 1 })
            .lean();

        // Convert MongoDB documents into category names
        const categoryNames = categories.map(item => item.name);

        return res.status(200).json({
            success: true,
            categories: categoryNames
        });

    } catch (error) {
        console.error("Get categories error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch categories"
        });
    }
}


// =====================================
// ADD NEW CATEGORY
// =====================================

async function addCategory(req, res) {
    try {
        console.log("1. Add category API called");

        const name = String(req.body?.name || "").trim();

        console.log("2. Category name:", name);

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        console.log("3. Database connection:", Category.db.readyState);
        // 1 means connected

        const newCategory = await Category.create({ name });

        console.log("4. Category saved:", newCategory);

        return res.status(201).json({
            success: true,
            message: "Category added successfully",
            category: newCategory
        });

    } catch (error) {
        console.error("CATEGORY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add category",
            error: error.message
        });
    }
}


module.exports = {
    getCategories,
    addCategory
};
