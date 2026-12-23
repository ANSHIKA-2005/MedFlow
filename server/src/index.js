import { pool } from "./db.js";
import express from "express";

const app = express();
app.use(express.json()); // lets the server read JSON sent to it

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;
app.get("/clinics", async (req, res) => {
  const result = await pool.query("SELECT * FROM clinics");
  res.json(result.rows);
});
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));