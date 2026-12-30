import { pool } from "../db.js";

export function requireRole(...allowed) {
  return async (req, res, next) => {
    const result = await pool.query(
      "SELECT role FROM memberships WHERE user_id = $1 AND clinic_id = $2",
      [req.userId, req.params.clinicId]
    );

    if (!allowed.includes(result.rows[0]?.role)) {
      return res.status(403).json({ error: "You don't have permission" });
    }
    next();
  };
}