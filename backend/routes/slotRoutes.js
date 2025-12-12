import express from "express";
import Slot from "../models/Slot.js";
import Booking from "../models/Booking.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { adminMiddleware } from "../middleware/adminMiddleware.js";

const router = express.Router();

// ADMIN: CREATE SLOT
router.post("/create", authMiddleware, adminMiddleware, async (req, res) => {
  const { slotNumber } = req.body;

  try {
    if (!slotNumber) return res.json({ message: "Slot number required" });

    const exists = await Slot.findOne({ slotNumber });
    if (exists) return res.json({ message: "Slot already exists" });

    const slot = await Slot.create({ slotNumber });
    res.json({ message: "Slot created", slot });
  } catch (err) {
    res.json({ error: err.message });
  }
});

// GET ALL SLOTS
router.get("/", async (req, res) => {
  const slots = await Slot.find().sort({ slotNumber: 1 });
  res.json(slots);
});

// GET AVAILABLE SLOTS FOR TIME RANGE
router.post("/available", async (req, res) => {
  const { startTime, endTime } = req.body;

  try {
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (!startTime || !endTime) {
      return res.json({ message: "Start and end time required" });
    }

    if (end <= start) {
      return res.json({ message: "End time must be after start time" });
    }

    const allSlots = await Slot.find();

    const overlappingBookings = await Booking.find({
      startTime: { $lt: end },
      endTime: { $gt: start }
    }).select("slotId");

    const bookedIds = overlappingBookings.map((b) => b.slotId.toString());

    const availableSlots = allSlots.filter(
      (s) => !bookedIds.includes(s._id.toString())
    );

    res.json(availableSlots);
  } catch (err) {
    res.json({ error: err.message });
  }
});

export default router;
