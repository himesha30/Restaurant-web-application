const TableBooking = require("../models/table");
const User = require("../models/User");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

// Get all bookings (admin only)
exports.getAllBookings = async (req, res) => {
  try {
    const { status, date, userName } = req.query;
    const filterQuery = {};
    
    if (status) filterQuery.status = status;
    if (userName) filterQuery.userName = { $regex: userName, $options: 'i' };
    if (date) {
      const selectedDate = new Date(date);
      selectedDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(selectedDate);
      nextDay.setDate(selectedDate.getDate() + 1);
      
      filterQuery.date = {
        $gte: selectedDate,
        $lt: nextDay
      };
    }
    
    const bookings = await TableBooking.find(filterQuery)
      .sort({ date: 1, time: 1 })
      .populate("user", "name email");
      
    res.json({ success: true, bookings });
  } catch (err) {
    console.error("Get all bookings error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get user's bookings
exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await TableBooking.find({ user: req.params.userId })
      .sort({ date: -1, time: 1 });
      
    res.json({ success: true, bookings });
  } catch (err) {
    console.error("Get user bookings error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get user's bookings by email
exports.getUserBookingsByEmail = async (req, res) => {
  try {
    const bookings = await TableBooking.find({ userEmail: req.params.email })
      .sort({ date: -1, time: 1 });
      
    res.json({ success: true, bookings });
  } catch (err) {
    console.error("Get user bookings by email error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Get single booking by ID
exports.getBookingById = async (req, res) => {
  try {
    const booking = await TableBooking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }
    
    res.json({ success: true, booking });
  } catch (err) {
    console.error("Get booking error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Create new booking
exports.createBooking = async (req, res) => {
  const {
    userId,
    userName,
    userEmail,
    phoneNumber,
    date,
    time,
    guestCount,
    tablePreference,
    specialRequests,
    occasion,
    tableNumber
  } = req.body;

  try {
    // Validate date is not in the past
    const bookingDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (bookingDate < today) {
      return res.status(400).json({
        success: false,
        message: "Booking date cannot be in the past"
      });
    }
    
    // Check if user exists if userId provided
    if (userId) {
      const user = await User.findById(userId);
      if (!user) {
        return res.status(400).json({
          success: false,
          message: "User not found"
        });
      }
    }
    
    // Check for existing bookings in the same time slot
    const existingBookings = await TableBooking.find({
      date: bookingDate,
      time: time,
      status: { $in: ["pending", "confirmed"] }
    });
    
    // Check if specific table is already booked
    if (tableNumber) {
      const tableAlreadyBooked = existingBookings.some(
        booking => booking.tableNumber === tableNumber
      );
      
      if (tableAlreadyBooked) {
        return res.status(400).json({
          success: false,
          message: `Table ${tableNumber} is already booked at this time. Please select another table.`
        });
      }
    }
    
    // Simple capacity check (assuming max 10 tables at a time)
    if (existingBookings.length >= 10) {
      return res.status(400).json({
        success: false,
        message: "No tables available at this time. Please select another time."
      });
    }
    
    const newBooking = new TableBooking({
      user: userId,
      userName,
      userEmail,
      phoneNumber,
      date: bookingDate,
      time,
      guestCount,
      tablePreference,
      specialRequests,
      occasion,
      tableNumber
    });
    
    await newBooking.save();
    
    res.status(201).json({
      success: true,
      booking: newBooking,
      message: "Table booking created successfully"
    });
  } catch (err) {
    console.error("Create booking error:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Server error creating booking"
    });
  }
};

// Update booking
exports.updateBooking = async (req, res) => {
  const {
    date,
    time,
    guestCount,
    tablePreference,
    specialRequests,
    phoneNumber,
    occasion,
    tableNumber
  } = req.body;

  try {
    const booking = await TableBooking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }
    
    // Only allow updating if status is 'pending'
    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Cannot modify a booking that has been confirmed, cancelled, or completed"
      });
    }
    
    // Validate date is not in the past
    if (date) {
      const bookingDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (bookingDate < today) {
        return res.status(400).json({
          success: false,
          message: "Booking date cannot be in the past"
        });
      }
      
      booking.date = bookingDate;
    }
    
    // Check if the table is already booked if changing the table, date, or time
    if ((tableNumber && tableNumber !== booking.tableNumber) || 
        (date && date !== booking.date.toISOString().split('T')[0]) || 
        (time && time !== booking.time)) {
      
      const checkDate = date ? new Date(date) : booking.date;
      const checkTime = time || booking.time;
      const checkTableNumber = tableNumber || booking.tableNumber;
      
      const existingBookings = await TableBooking.find({
        date: checkDate,
        time: checkTime,
        tableNumber: checkTableNumber,
        status: { $in: ["pending", "confirmed"] },
        _id: { $ne: booking._id } // Exclude current booking
      });
      
      if (existingBookings.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Table ${checkTableNumber} is already booked at this time. Please select another table or time.`
        });
      }
    }
    
    if (time) booking.time = time;
    if (guestCount) booking.guestCount = guestCount;
    if (tablePreference) booking.tablePreference = tablePreference;
    if (specialRequests !== undefined) booking.specialRequests = specialRequests;
    if (phoneNumber) booking.phoneNumber = phoneNumber;
    if (occasion) booking.occasion = occasion;
    if (tableNumber) booking.tableNumber = tableNumber;
    
    await booking.save();
    
    res.json({
      success: true,
      booking,
      message: "Booking updated successfully"
    });
  } catch (err) {
    console.error("Update booking error:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Server error updating booking"
    });
  }
};

// Update booking status (admin only)
exports.updateBookingStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const booking = await TableBooking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }
    
    booking.status = status;
    await booking.save();
    
    res.json({
      success: true,
      booking,
      message: `Booking status updated to ${status}`
    });
  } catch (err) {
    console.error("Update booking status error:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await TableBooking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }
    
    // Only allow cancellation if status is 'pending' or 'confirmed'
    if (booking.status !== "pending" && booking.status !== "confirmed") {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel a booking that is already cancelled or completed"
      });
    }
    
    booking.status = "cancelled";
    await booking.save();
    
    res.json({
      success: true,
      booking,
      message: "Booking cancelled successfully"
    });
  } catch (err) {
    console.error("Cancel booking error:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// Delete booking (admin only)
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await TableBooking.findByIdAndDelete(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }
    
    res.json({
      success: true,
      message: "Booking deleted successfully"
    });
  } catch (err) {
    console.error("Delete booking error:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// Generate PDF report
exports.generatePdfReport = async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    const query = {};
    
    if (status) query.status = status;
    
    if (startDate || endDate) {
      query.date = {};
      
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        query.date.$gte = start;
      }
      
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }
    
    const bookings = await TableBooking.find(query).sort({ date: 1, time: 1 });
    
    // Create PDF
    const doc = new PDFDocument({ margin: 50 });
    
    // Set response headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=table-bookings-report.pdf');
    
    // Pipe PDF to response
    doc.pipe(res);
    
    // Add content to PDF
    doc.fontSize(20).text('Table Bookings Report', { align: 'center' });
    doc.moveDown();
    
    // Add filters info
    doc.fontSize(12).text('Filters:', { underline: true });
    if (status) doc.text(`Status: ${status}`);
    if (startDate) doc.text(`From: ${new Date(startDate).toLocaleDateString()}`);
    if (endDate) doc.text(`To: ${new Date(endDate).toLocaleDateString()}`);
    doc.moveDown();
    
    // Total bookings
    doc.fontSize(12).text(`Total Bookings: ${bookings.length}`);
    doc.moveDown();
    
    // Table of bookings
    if (bookings.length > 0) {
      const tableTop = doc.y;
      const tableLeft = 50;
      
      // Table headers
      doc.fontSize(10).text('Name', tableLeft, tableTop);
      doc.text('Date', tableLeft + 100, tableTop);
      doc.text('Time', tableLeft + 180, tableTop);
      doc.text('Guests', tableLeft + 230, tableTop);
      doc.text('Status', tableLeft + 280, tableTop);
      doc.text('Phone', tableLeft + 340, tableTop);
      
      // Underline headers
      doc.moveTo(tableLeft, tableTop + 15)
         .lineTo(tableLeft + 480, tableTop + 15)
         .stroke();
      
      // Table rows
      let rowTop = tableTop + 25;
      
      bookings.forEach((booking, i) => {
        // Add new page if needed
        if (rowTop > doc.page.height - 50) {
          doc.addPage();
          rowTop = 50;
          
          // Add headers to new page
          doc.fontSize(10).text('Name', tableLeft, rowTop);
          doc.text('Date', tableLeft + 100, rowTop);
          doc.text('Time', tableLeft + 180, rowTop);
          doc.text('Guests', tableLeft + 230, rowTop);
          doc.text('Status', tableLeft + 280, rowTop);
          doc.text('Phone', tableLeft + 340, rowTop);
          
          doc.moveTo(tableLeft, rowTop + 15)
             .lineTo(tableLeft + 480, rowTop + 15)
             .stroke();
             
          rowTop += 25;
        }
        
        // Format date
        const bookingDate = new Date(booking.date).toLocaleDateString();
        
        // Add row data
        doc.fontSize(9);
        doc.text(booking.userName.substring(0, 18), tableLeft, rowTop);
        doc.text(bookingDate, tableLeft + 100, rowTop);
        doc.text(booking.time, tableLeft + 180, rowTop);
        doc.text(booking.guestCount.toString(), tableLeft + 230, rowTop);
        doc.text(booking.status, tableLeft + 280, rowTop);
        doc.text(booking.phoneNumber, tableLeft + 340, rowTop);
        
        // Add separator line
        if (i < bookings.length - 1) {
          doc.moveTo(tableLeft, rowTop + 15)
             .lineTo(tableLeft + 480, rowTop + 15)
             .stroke();
        }
        
        rowTop += 25;
      });
    } else {
      doc.text('No bookings found matching the criteria.');
    }
    
    // Summary by status
    doc.addPage();
    doc.fontSize(16).text('Booking Summary by Status', { align: 'center' });
    doc.moveDown();
    
    const statusCounts = {
      pending: bookings.filter(b => b.status === 'pending').length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
      completed: bookings.filter(b => b.status === 'completed').length
    };
    
    doc.fontSize(12);
    doc.text(`Pending: ${statusCounts.pending}`);
    doc.text(`Confirmed: ${statusCounts.confirmed}`);
    doc.text(`Cancelled: ${statusCounts.cancelled}`);
    doc.text(`Completed: ${statusCounts.completed}`);
    
    // End the PDF
    doc.end();
  } catch (err) {
    console.error("Generate PDF report error:", err);
    res.status(500).json({ 
      success: false, 
      message: "Error generating report" 
    });
  }
};

// Get available tables
exports.getAvailableTables = async (req, res) => {
  try {
    const { date, time } = req.query;
    
    if (!date || !time) {
      return res.status(400).json({
        success: false,
        message: "Date and time are required"
      });
    }
    
    const bookingDate = new Date(date);
    
    // Get all tables that are already booked for this date and time
    const bookedTables = await TableBooking.find({
      date: {
        $gte: new Date(bookingDate.setHours(0, 0, 0, 0)),
        $lt: new Date(bookingDate.setHours(23, 59, 59, 999))
      },
      time: time,
      status: { $in: ["pending", "confirmed"] }
    }).select('tableNumber');
    
    // Extract just the table numbers
    const bookedTableNumbers = bookedTables.map(booking => booking.tableNumber);
    
    // Generate available tables (assuming tables 1-10 exist)
    const allTables = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1,
      seats: i < 3 ? 2 : i < 6 ? 4 : i < 8 ? 6 : 8, // Assign seating capacity based on table ID
      isAvailable: !bookedTableNumbers.includes(i + 1)
    }));
    
    res.json({
      success: true,
      tables: allTables
    });
  } catch (err) {
    console.error("Get available tables error:", err);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};
