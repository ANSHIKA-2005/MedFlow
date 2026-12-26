import { pool } from "./db.js";
import express from "express";
import authRoutes from "./modules/auth/auth.routes.js";

const app = express();
app.use(express.json()); // lets the server read JSON sent to it
app.use("/auth", authRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;
app.get("/clinics", async (req, res) => {
  const result = await pool.query("SELECT * FROM clinics");
  res.json(result.rows);
});

app.use((err, req, res, next) => {
  console.error(err); // poori detail sirf terminal me
  res.status(500).json({ error: "Something went wrong" });
});
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));