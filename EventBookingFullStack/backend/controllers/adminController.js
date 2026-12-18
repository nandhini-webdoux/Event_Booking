
const User = require("../models/User");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

// GET ADMIN DASHBOARD STATISTICS
async function getDashboardStats(req, res) {
  try {
    // Count regular users
    const totalUsers = await User.countDocuments({ role: "user" });

    // Count all events
    const totalEvents = await Event.countDocuments();

    // Count confirmed bookings
    const totalBookings = await Booking.countDocuments({
      status: "confirmed",
    });

    // Calculate revenue from confirmed bookings
    const revenueResult = await Booking.aggregate([
      {
        $match: { status: "confirmed" },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$amount" },
        },
      },
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      stats: {
        totalUsers,
        totalEvents,
        totalBookings,
        totalRevenue,
      },
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

// GET RECENT BOOKINGS
async function getRecentBookings(req, res) {
  try {
    const recentBookings = await Booking.find()
      .sort({ bookedAt: -1 })
      .limit(5)
      .lean();

    return res.status(200).json({
      success: true,
      message: "Recent bookings fetched successfully",
      bookings: recentBookings,
    });
  } catch (error) {
    console.error("Recent bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

// GET ALL USERS
async function getAllUsers(req, res) {
  try {
    const users = await User.find().lean();

    const normalUsers = users.map((user) => {
      const isActive =
        typeof user.isActive === "boolean"
          ? user.isActive
          : String(user.status || "active").trim().toLowerCase() !==
            "deactivated";

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive,
        status: user.status || (isActive ? "active" : "deactivated"),
      };
    });

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      totalUsers: normalUsers.filter(
        (user) => String(user.role).toLowerCase() === "user"
      ).length,
      users: normalUsers,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

// ACTIVATE / DEACTIVATE USER IN MONGODB
async function updateUserStatus(req, res) {
  try {
    const { id } = req.params;

    const currentUser = await User.findOne({ id: Number(id) });

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const currentActive =
      typeof currentUser.isActive === "boolean"
        ? currentUser.isActive
        : String(currentUser.status || "active").trim().toLowerCase() !==
          "deactivated";

    let nextActive;

    if (typeof req.body?.isActive === "boolean") {
      nextActive = req.body.isActive;
    } else if (typeof req.body?.status === "string") {
      nextActive =
        req.body.status.trim().toLowerCase() !== "deactivated";
    } else {
      nextActive = !currentActive;
    }

    const nextStatus = nextActive ? "active" : "deactivated";

    const updatedUser = await User.findOneAndUpdate(
      { id: Number(id) },
      {
        $set: {
          isActive: nextActive,
          status: nextStatus,
        },
      },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: `User ${nextActive ? "activated" : "deactivated"} successfully`,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        isActive: nextActive,
        status: nextStatus,
      },
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

module.exports = {
  getDashboardStats,
  getRecentBookings,
  getAllUsers,
  updateUserStatus,
};
