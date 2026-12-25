import { Router } from "express";
import bcrypt from "bcrypt";
import { pool } from "../../db.js";

const router = Router();

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  // 1. Input check
  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({ error: "Name, email and 8+ character password required" });
  }

  // 2. Password ko hash karo
  const hash = await bcrypt.hash(password, 10);

  try {
    // 3. Database me save karo
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name, email.toLowerCase(), hash]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Email already registered" });
    }
    throw err;
  }
});

export default router;