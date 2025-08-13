import dotenv from "dotenv";
dotenv.config();
import express from "express";
import NewsRoutes from "./routes/NewsRoutes.js";
import UserRoutes from "./routes/LoginRoutes.js";
import { initClient , createNewsTableIfNotExists } from "./dbconnect.js";
import cors from "cors";

const router = express.Router();

const PORT = process.env.PORT ?? 5000;

const app = express();
app.use(cors()); // Enable CORS for all routes
app.use(express.json());

const client = initClient(process.env);

  client
  .connect()
  .then(async () => {
    console.log("✅ Connected to the database");

    await createNewsTableIfNotExists(client); // ✅ You are now passing the client correctly

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Database connection error:", err);
  });


router.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the API",
    status: "test",
  });
});

app.use(express.json());
app.use("/api", router);
app.use("/api/news", NewsRoutes);
app.use("/api/auth", UserRoutes);
