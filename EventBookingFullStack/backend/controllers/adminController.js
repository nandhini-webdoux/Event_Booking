const { readData, writeData } = require("../utils/fileStore");

function normalizeUserActive(user) {
  if (typeof user?.isActive === "boolean") return user.isActive;
  return String(user?.status || "active").trim().toLowerCase() !== "deactivated";
}

// GET ADMIN DASHBOARD STATISTICS
async function getDashboardStats(req, res) {
  try {
    const users = await readData("users.json");
    const events = await readData("events.json");
    const bookings = await readData("bookings.json");

    // Count only active bookings
    const activeBookings = bookings.filter(
      (booking) => booking.status === "confirmed"
    );

    // Calculate total revenue from confirmed bookings
    const totalRevenue = activeBookings.reduce(
      (total, booking) => total + booking.amount,
      0
    );

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics fetched successfully",
      stats: {
        totalUsers: users.filter((user) => user.role === "user").length,
        totalEvents: events.length,
        totalBookings: activeBookings.length,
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
    const bookings = await readData("bookings.json");

    // Sort bookings by latest booking date
    const recentBookings = bookings
      .sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt))
      .slice(0, 5);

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
    const users = await readData("users.json");

    // Include both admin and regular user accounts in the admin user list.
    const normalUsers = users
      .map((user) => {
        const isActive = normalizeUserActive(user);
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
      totalUsers: normalUsers.filter((user) => String(user.role).toLowerCase() === "user").length,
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

// ACTIVATE / DEACTIVATE USER IN users.json
async function updateUserStatus(req, res) {
  try {
    const { id } = req.params;
    const users = await readData("users.json");

    const index = users.findIndex((user) => String(user.id) === String(id));
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const currentUser = users[index];
    const currentActive = normalizeUserActive(currentUser);

    let nextActive;
    if (typeof req.body?.isActive === "boolean") {
      nextActive = req.body.isActive;
    } else if (typeof req.body?.status === "string") {
      nextActive = req.body.status.trim().toLowerCase() !== "deactivated";
    } else {
      nextActive = !currentActive;
    }

    const nextStatus = nextActive ? "active" : "deactivated";

    users[index] = {
      ...currentUser,
      isActive: nextActive,
      status: nextStatus,
    };

    await writeData("users.json", users);

    return res.status(200).json({
      success: true,
      message: `User ${nextActive ? "activated" : "deactivated"} successfully`,
      user: {
        id: users[index].id,
        name: users[index].name,
        email: users[index].email,
        phone: users[index].phone,
        role: users[index].role,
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