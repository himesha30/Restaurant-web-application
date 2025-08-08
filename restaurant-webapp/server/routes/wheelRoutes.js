const express = require("express");
const router = express.Router();
const User = require("../models/User");

// Spin the wheel and record user's spin
router.post("/spin", async (req, res) => {
  const { userId, discount } = req.body;

  try {
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    // Check if user has already spun the wheel
    if (user.wheelSpun) {
      return res.status(400).json({ 
        success: false, 
        message: "User has already used the discount wheel" 
      });
    }

    // Update user with wheel spin status and current discount
    user.wheelSpun = true;
    user.currentDiscount = discount;
    await user.save();

    res.json({
      success: true,
      discount: discount,
      message: "Discount applied successfully"
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
});

// Get user's wheel spin status
router.get("/status/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    res.json({
      success: true,
      wheelSpun: user.wheelSpun,
      currentDiscount: user.currentDiscount
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
});

module.exports = router;
