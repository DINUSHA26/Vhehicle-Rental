require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const errorHandler = require('./middlewares/error');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Highly permissive for frontend development running on arbitrary ports
app.use(cors({ origin: true, credentials: true }));
app.use(helmet());
app.use(morgan("dev"));

// Database connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected successfully."))
  .catch((err) => console.error("MongoDB connection error:", err));

// Route Files
const auth = require('./routes/auth');
const vehicles = require('./routes/vehicles');
const sellers = require('./routes/sellers');
const maintenance = require('./routes/maintenance');
const bookings = require('./routes/bookings');
const notifications = require('./routes/notifications');

// Boot background scanning processes
require('./cron/maintenanceCron');

// Mount Routers
app.use('/api/auth', auth);
app.use('/api/vehicles', vehicles);
app.use('/api/sellers', sellers);
app.use('/api/maintenance', maintenance);
app.use('/api/bookings', bookings);
app.use('/api/notifications', notifications);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "success", message: "LankaRent Formatted API is running" });
});

// Implement generic Error Handler mechanism at the base of the chain
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
