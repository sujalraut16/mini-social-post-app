import "dotenv/config";               // load values from .env
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";

const app = express();
app.use(cors());                      // let the React app call this API
app.use(express.json());              // read JSON sent in requests

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });         // simple "is it alive?" route
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

// Error handler must be registered after the routes
app.use((err, req, res, next) => {
  console.error(err.message);
  const bad = err.name === "MulterError" || err.name === "CastError" || err.message.startsWith("Only");
  res.status(bad ? 400 : 500).json({ message: bad ? err.message : "Something went wrong" });
});

const PORT = process.env.PORT || 5000;

try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}