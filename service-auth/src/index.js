import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import router from "./routes.js";
import { startTracing } from "./observability/tracing.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── bootstrap ────────────────────────────────────────────────────────────────
async function bootstrap() {
  dotenv.config({ path: path.resolve(__dirname, "../../.env") });

  // Initialize OTel FIRST so instrumentation wraps all libraries
  await startTracing();

  const app = express();

  const { MONGODB_URI_AUTH, AUTH_SERVICE_PORT, CORS_ALLOWED_ORIGINS } = process.env;

  // Middleware
  app.use(express.json());
  // CORS allowed origins from env (comma-separated). Defaults cover common local dev ports.
  const allowedOrigins = (CORS_ALLOWED_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow non-browser or same-origin requests (no Origin header), and whitelisted origins
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error("Not allowed by CORS"));
      },
      credentials: true,
    })
  );

  app.use(helmet());

  // MongoDB connection
  mongoose.set("debug", true); // print logs on container
  mongoose
    .connect(MONGODB_URI_AUTH)
    .then(async () => {
      console.log("MongoDB Auth connected");
    })
    .catch((err) => console.error("MongoDB Auth connection error:", err));

  // Routes
  app.get("/", (_req, res) => {
    res.send("Welcome to Auth Service API!");
  });

  app.use("/", router);

  const port = AUTH_SERVICE_PORT || 3001;
  app.listen(port, () => {
    console.log(`Auth Service API running on port ${port}`);
  });
}

void bootstrap();
