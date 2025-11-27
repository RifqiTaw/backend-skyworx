import express from "express";
import { pool } from "../db.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

router.get("/", auth, async (req, res) => {
  const result = await pool.query("SELECT * FROM products ORDER BY id ASC");
  res.json(result.rows);
});

router.post("/", auth, async (req, res) => {
  const { name, description, price } = req.body;
  const result = await pool.query(
    "INSERT INTO products (name, description, price) VALUES ($1, $2, $3) RETURNING *",
    [name, description, price]
  );
  res.json(result.rows[0]);
});

// PUT update
router.put("/:id", auth, async (req, res) => {
  const { id } = req.params;
  const { name, description, price } = req.body;

  const result = await pool.query(
    "UPDATE products SET name=$1, description=$2, price=$3 WHERE id=$4 RETURNING *",
    [name, description, price, id]
  );

  res.json(result.rows[0]);
});

// DELETE product
router.delete("/:id", auth, async (req, res) => {
  const { id } = req.params;
  await pool.query("DELETE FROM products WHERE id=$1", [id]);
  res.json({ message: "Deleted" });
});

export default router;
