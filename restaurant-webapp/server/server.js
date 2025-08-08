const express = require("express");
const connectDB = require("./config/db");
const cors = require("cors");
require("dotenv").config();
const User = require("./models/User");

const app = express();
connectDB();



app.use(cors());
app.use(express.json());



// Routes
app.use("/api/menu", require("./routes/menuRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/wheel", require("./routes/wheelRoutes"));
app.use("/api/table", require("./routes/tablerouts"));

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

