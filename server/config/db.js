const mongoose = require("mongoose");

// connect to mongodb atlas
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.log("DB connection failed:", err.message);
    process.exit(1); // stop the app if db is not connected
  }
};

module.exports = connectDB;