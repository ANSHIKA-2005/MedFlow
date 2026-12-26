import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const [type, token] = (req.headers.authorization ?? "").split(" ");

  if (type !== "Bearer" || !token) {
    return res.status(401).json({ error: "Please log in" });
  }

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = data.userId;
    next(); // pass sahi hai, aage jaane do
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}