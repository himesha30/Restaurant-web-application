const mongoose = require("mongoose");

const tableBookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    guestCount: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    tablePreference: {
      type: String,
      enum: ["any", "window", "outdoor", "private", "bar"],
      default: "any",
    },
    tableNumber: {
      type: Number,
      min: 1,
    },
    specialRequests: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
    occasion: {
      type: String,
      enum: ["none", "birthday", "anniversary", "business", "other"],
      default: "none",
    }
  },
  { timestamps: true }
);

// Ensure booking date is not in the past
tableBookingSchema.pre('save', function(next) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (this.date < today) {
    const error = new Error('Booking date cannot be in the past');
    return next(error);
  }
  next();
});

module.exports = mongoose.model("TableBooking", tableBookingSchema);
