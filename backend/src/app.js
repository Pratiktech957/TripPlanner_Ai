import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";
import { notFoundHandler } from "./middleware/notFoundHandler.js";
import { errorHandler } from "./middleware/errorHandler.js";

// Import all routes
import tripRoutes from "./routes/tripRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import emergencyRoutes from "./routes/emergencyRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import packingRoutes from "./routes/packingRoutes.js";
import cultureRoutes from "./routes/cultureRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import routePlanRoutes from "./routes/routePlanRoutes.js";
import itineraryRoutes from "./routes/itineraryRoutes.js";
import emergencyGuideRoutes from "./routes/emergencyGuideRoutes.js";
import journalRoutes from "./routes/journalRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import memoryRoutes from "./routes/memoryRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import languageRoutes from "./routes/languageRoutes.js";

const app = express();

// ====== Middleware Setup ======
app.use(cors());
app.use(bodyParser.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));

// ====== Static File Setup ======
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "../../frontend")));

// ====== API Route Mounting ======
app.use("/api", tripRoutes);
app.use("/api", chatRoutes);
app.use("/api", emergencyRoutes);
app.use("/api", budgetRoutes);
app.use("/api", packingRoutes);
app.use("/api", cultureRoutes);
app.use("/api", healthRoutes);
app.use("/api", routePlanRoutes);
app.use("/api", itineraryRoutes);
app.use("/api", emergencyGuideRoutes);
app.use("/api", journalRoutes);
app.use("/api", profileRoutes);
app.use("/api", memoryRoutes);
app.use("/api", weatherRoutes);
app.use("/api", languageRoutes);

// ====== Frontend Route (Fallback) ======
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../../frontend/index.html"));
});

// ====== Error Handlers ======
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
