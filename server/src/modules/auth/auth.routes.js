import { Router } from "express";
import bcrypt from "bcrypt";
import { pool } from "../../db.js";
import jwt from "jsonwebtoken";
import { requireAuth } from "../../middleware/auth.js";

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

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password required" });
  }

  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email.toLowerCase()]
  );
  const user = result.rows[0];

  const match = user && (await bcrypt.compare(password, user.password_hash));
  if (!match) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: "15m",
  });

  res.json({ token });
});

router.get("/me", requireAuth, async (req, res) => {
  const result = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [req.userId]
  );
  res.json(result.rows[0]);
});

export default router;