import "dotenv/config";
import cors from "cors";
import express from "express";
import { connectToDatabase } from "./config/db.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import issueRoutes from "./routes/issues.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/issues", issueRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

try {
  await connectToDatabase();
  app.listen(port, () => {
    console.log(`IssueNest API is running at http://localhost:${port}`);
  });
} catch (error) {
  console.error("Could not start the server:", error.message);
  process.exit(1);
}