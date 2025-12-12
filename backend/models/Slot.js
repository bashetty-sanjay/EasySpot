import mongoose from "mongoose";

const slotSchema = mongoose.Schema(
  {
    slotNumber: { type: Number, required: true, unique: true }
  },
  { timestamps: true }
);

export default mongoose.model("Slot", slotSchema);
