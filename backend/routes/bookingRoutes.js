import express from "express";
import Slot from "../models/Slot.js";
import Booking from "../models/Booking.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { adminMiddleware } from "../middleware/adminMiddleware.js";

const router = express.Router();
const PRICE_PER_HOUR = Number(process.env.PRICE_PER_HOUR || 20);

// BOOK SLOT WITH TIME RANGE + PRICE CALC
router.post("/book", authMiddleware, async (req, res) => {
  const { vehicleNumber, slotNumber, startTime, endTime } = req.body;
  const userName = req.user.email;

  try {
    if (!vehicleNumber || !slotNumber || !startTime || !endTime) {
      return res.json({ message: "All fields are required" });
    }

    const slot = await Slot.findOne({ slotNumber });
    if (!slot) return res.json({ message: "Slot not found" });

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      return res.json({ message: "Invalid time range" });
    }

    const overlapping = await Booking.findOne({
      slotId: slot._id,
      startTime: { $lt: end },
      endTime: { $gt: start }
    });

    if (overlapping) {
      return res.json({ message: "Slot already booked for that time" });
    }

    const hours = Math.ceil((end - start) / (1000 * 60 * 60)); // round up
    const price = hours * PRICE_PER_HOUR;

    const booking = await Booking.create({
      userName,
      vehicleNumber,
      slotId: slot._id,
      startTime: start,
      endTime: end,
      price
    });

    res.json({
      message: "Booking successful",
      booking,
      bill: `₹${price} for ${hours} hour(s)`
    });
  } catch (err) {
    res.json({ error: err.message });
  }
});

// GET USER'S OWN BOOKINGS
router.get("/", authMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({ userName: req.user.email })
      .populate("slotId")
      .sort({ startTime: 1 });

    res.json(bookings);
  } catch (err) {
    res.json({ error: err.message });
  }
});

// ADMIN: GET ALL BOOKINGS
router.get("/all", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("slotId")
      .sort({ startTime: 1 });

    res.json(bookings);
  } catch (err) {
    res.json({ error: err.message });
  }
});

// CANCEL BOOKING
router.delete("/cancel/:id", authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) return res.json({ message: "Booking not found" });

    if (booking.userName !== req.user.email && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not allowed to cancel this booking" });
    }

    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: "Booking cancelled" });
  } catch (err) {
    res.json({ error: err.message });
  }
});

export default router;
