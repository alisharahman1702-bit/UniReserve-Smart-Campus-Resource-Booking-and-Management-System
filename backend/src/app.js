import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

// Allow the React dev server to call this API from a different port.
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

// Parse incoming JSON bodies into req.body.
app.use(express.json());

// Simple health check so you can confirm the server is up in a browser.
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "UniReserve API is running." });
});

// Feature routes
app.use("/api/auth", authRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);

// 404 + central error handler (must be last)
app.use(notFound);
app.use(errorHandler);

export default app;
