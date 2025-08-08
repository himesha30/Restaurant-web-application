const express = require("express");
const router = express.Router();
const Order = require("../models/order");

// Get all orders (no auth required now)
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get user orders by email (no auth required now)
router.get("/user/:email", async (req, res) => {
  try {
    const userEmail = req.params.email;
    const orders = await Order.find({ userEmail: userEmail }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create a new order (no auth required now)
router.post("/", async (req, res) => {
  try {
    const {
      items,
      totalAmount,
      orderType,
      deliveryDetails,
      notes,
      userName,
      userEmail,
    } = req.body;
    
    // Create new order without requiring user ID
    const newOrder = new Order({
      userName,
      userEmail,
      items,
      totalAmount,
      orderType,
      deliveryDetails: orderType === "delivery" ? deliveryDetails : null,
      notes,
      status: "pending"
    });

    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update order status (no auth required now)
router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update order details (no auth required now)
router.put("/:id", async (req, res) => {
    try {
      const order = await Order.findById(req.params.id);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
  
      // Only allow updating if order is pending
      if (order.status !== "pending") {
        return res.status(400).json({ message: "Cannot edit order after it's been accepted" });
      }
  
      // Update allowed fields
      const { orderType, deliveryDetails, notes } = req.body;
      order.orderType = orderType || order.orderType;
      if (orderType === "delivery") {
        order.deliveryDetails = deliveryDetails || order.deliveryDetails;
      }
      order.notes = notes || order.notes;
  
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });
  
  // Delete order (no auth required now)
  router.delete("/:id", async (req, res) => {
    try {
      const order = await Order.findById(req.params.id);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
  
      await Order.findByIdAndDelete(req.params.id);
      res.json({ message: "Order removed" });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  });
  
  module.exports = router;
  
