import express from "express";
import { pool } from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import axios from "axios";

const router = express.Router();

router.post("/login", async (req, res) => {
  const { username, password, captcha } = req.body;

  // 1. captcha harus ada
  if (!captcha) return res.status(400).json({ message: "Captcha required" });

  // 2. verifikasi captcha ke Google
  const googleRes = await axios.post(
    `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.CAPTCHA_SECRET_KEY}&response=${captcha}`
  );

  if (!googleRes.data.success) {
    return res.status(400).json({ message: "Captcha invalid" });
  }

  const result = await pool.query("SELECT * FROM users WHERE username=$1", [
    username,
  ]);

  if (result.rows.length === 0)
    return res.status(400).json({ message: "Invalid user" });

  const user = result.rows[0];

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(400).json({ message: "Wrong password" });

  const token = jwt.sign(
    { id: user.id, username: user.username },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    }
  );

  res.json({ token });
});

export default router;
