const express = require("express");
const router = express.Router();
const tableController = require("../controllers/tableController");

// Get all bookings (admin only)
router.get("/", tableController.getAllBookings);

// Get user's bookings
router.get("/user/:userId", tableController.getUserBookings);

// Get user's bookings by email
router.get("/user-email/:email", tableController.getUserBookingsByEmail);

// Get single booking by ID
router.get("/:id", tableController.getBookingById);

// Create new booking
router.post("/", tableController.createBooking);

// Update booking
router.put("/:id", tableController.updateBooking);

// Update booking status (admin only)
router.put("/:id/status", tableController.updateBookingStatus);

// Cancel booking
router.put("/:id/cancel", tableController.cancelBooking);

// Delete booking (admin only)
router.delete("/:id", tableController.deleteBooking);

// Generate PDF report
router.get("/report/pdf", tableController.generatePdfReport);

// Get available tables
router.get("/available/tables", tableController.getAvailableTables);

module.exports = router;
