

const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Login user
exports.loginUser = async (req, res) => {
  const { name, password } = req.body;

  try {
    // Find user by name or email
    let user = await User.findOne({ 
      $or: [{ name }, { email: name }]
    });

    if (!user) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid credentials" 
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid credentials" 
      });
    }

    // Return user data
    res.json({
      success: true,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
};

// Register user
exports.registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    // Check if user exists
    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({ 
        success: false, 
        message: "User already exists" 
      });
    }

    // Create user
    user = new User({
      name,
      email,
      password,
      role: role || "Customer"
    });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    res.json({
      success: true,
      message: "User registered successfully"
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
};
