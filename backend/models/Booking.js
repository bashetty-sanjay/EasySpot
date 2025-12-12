import mongoose from "mongoose";

const bookingSchema = mongoose.Schema({
  userName: { type: String, required: true },  // user's email
  vehicleNumber: { type: String, required: true },
  slotId: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  price: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Booking", bookingSchema);
