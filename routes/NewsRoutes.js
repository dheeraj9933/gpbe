import { Router } from "express";

const router = Router();
import { getClient } from "../dbconnect.js";
import { authenticate } from "../utils/auth.js";

// Example: In-memory storage for news articles

// Create news route
router.post("/",  authenticate, async (req, res) => {
  const { title, content, image } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: "Title and content are required." });
  }
  const client = getClient();
  const query = `
    INSERT INTO news (title, content, image)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;

  try {
    const result = await client.query(query, [title, content, image]);
    return res.status(201).json(result.rows[0]); // ✅ Send the created news
  } catch (err) {
    console.error("❌ Error inserting news:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/", async (req, res) => {
  const client = getClient();
  const query = "SELECT * FROM news ORDER BY created_at DESC;";

  try {
    const result = await client.query(query);
    return res.status(200).json(result.rows); // ✅ Send the list of news
  } catch (err) {
    console.error("❌ Error fetching news:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/", async (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.status(400).json({ message: "ID is required." });
  }
  const client = getClient();
  const query = `
    DELETE FROM news WHERE id = $1 RETURNING *;
  `;

  try {
    const result = await client.query(query, [id]);
    return res.status(201).json(result.rows[0]); // ✅ Send the created news
  } catch (err) {
    console.error("❌ Error deleting news:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ message: "Invalid ID" });
  }

  const client = getClient();
  const query = `SELECT * FROM news WHERE id = $1;`;

  try {
    const result = await client.query(query, [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "News item not found" });
    }
    return res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error fetching news by ID:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/:id", authenticate, async (req, res) => {
  const id = parseInt(req.params.id);
  const { title, content, image } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ message: "Invalid ID" });
  }

  if (!title && !content && !image) {
    return res
      .status(400)
      .json({ message: "At least one field must be provided to update." });
  }

  const client = getClient();

  const fields = [];
  const values = [];
  let index = 1;

  if (title) {
    fields.push(`title = $${index++}`);
    values.push(title);
  }
  if (content) {
    fields.push(`content = $${index++}`);
    values.push(content);
  }
  if (image) {
    fields.push(`image = $${index++}`);
    values.push(image);
  }

  values.push(id); // last param is always the ID
  const query = `
    UPDATE news
    SET ${fields.join(", ")}
    WHERE id = $${index}
    RETURNING *;
  `;

  try {
    const result = await client.query(query, values);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "News item not found" });
    }
    return res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error("❌ Error updating news:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
