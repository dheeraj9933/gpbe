import { Router } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
const router = Router();
import { getClient } from "../dbconnect.js";

// Example: In-memory storage for news articles
// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  // Validate input
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password required." });
  }

  const client = getClient();

  try {
    // 1. Find user by username
    const userResult = await client.query(
      "SELECT * FROM users WHERE username = $1",
      [username]
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const user = userResult.rows[0];

    // 2. Compare passwords
    
    const match = await bcrypt.compare(password, user.password);
    console.log("Comparing passwords:", password, user.password, match);
    // const match = password === user.password;
    if (!match) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    // 3. Generate token (optional)
    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // 4. Send response
    return res.status(200).json({
      message: "Login successful",
      token,
      user: { id: user.id, username: user.username },
    });

  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;