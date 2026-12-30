import { Router } from "express";
import { pool } from "../../db.js";
import { requireAuth } from "../../middleware/auth.js";

const router = Router();

// Nayi clinic banao
router.post("/", requireAuth, async (req, res) => {
  const { name } = req.body ?? {};
  if (!name) return res.status(400).json({ error: "Clinic name required" });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      "INSERT INTO clinics (name) VALUES ($1) RETURNING id, name",
      [name]
    );
    const clinic = result.rows[0];
    await client.query(
      "INSERT INTO memberships (user_id, clinic_id, role) VALUES ($1, $2, 'admin')",
      [req.userId, clinic.id]
    );
    await client.query("COMMIT");
    res.status(201).json(clinic);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
});

// Sirf meri clinics
router.get("/", requireAuth, async (req, res) => {
  const result = await pool.query(
    `SELECT c.id, c.name, m.role
     FROM memberships m
     JOIN clinics c ON c.id = m.clinic_id
     WHERE m.user_id = $1`,
    [req.userId]
  );
  res.json(result.rows);
});

export default router;