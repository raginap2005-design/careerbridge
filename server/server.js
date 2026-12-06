const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

connectDB();

// remove keys starting with $ or containing . (stops nosql injection)
const clean = (obj) => {
  if (obj && typeof obj === "object") {
    for (const key of Object.keys(obj)) {
      if (key.startsWith("$") || key.includes(".")) {
        delete obj[key];
      } else {
        clean(obj[key]);
      }
    }
  }
};

const app = express();

app.use(helmet()); // secure headers
app.use(cors({ origin: process.env.CLIENT_URL })); // only our frontend
app.use(express.json({ limit: "10kb" })); // limit body size
app.use((req, res, next) => {
  clean(req.body);
  clean(req.params);
  next();
});


app.get("/", (req, res) => res.send("CareerBridge API running"));

app.use("/api/auth", require("./routes/authRoutes"));

app.use(notFound);
app.use(errorHandler); // always keep this last

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));