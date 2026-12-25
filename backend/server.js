require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");
const User = require("./models/User");
const protect = require("./middleware/authMiddleware");

const app = express();

const allowedOrigins = (
    process.env.CLIENT_ORIGINS ||
    "http://localhost:5173"
).split(",").map(origin => origin.trim());

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/tasks", protect, taskRoutes);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Task Manager API is running"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.JWT_SECRET ||
            Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
            throw new Error("A strong JWT_SECRET is required");
        }
        await connectDB();
        await User.init();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();