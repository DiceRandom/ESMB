const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { v4: uuidv4 } = require('uuid');

// Create a user
router.post('/', async (req, res) => {
  const { username } = req.body;
  const userId = uuidv4();

  try {
    // Insert user
    await pool.query('INSERT INTO users (id, username) VALUES ($1, $2)', [userId, username]);

    // Auto-follow 10 random users
    const { rows } = await pool.query('SELECT id FROM users WHERE id != $1', [userId]);
    const randomUsers = rows.sort(() => 0.5 - Math.random()).slice(0, 10);

    for (const user of randomUsers) {
      await pool.query('INSERT INTO followers (user_id, following_id) VALUES ($1, $2)', [userId, user.id]);
    }

    res.json({ id: userId, username });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating user');
  }
});

// Get all users
router.get('/', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM users');
  res.json(rows);
});

module.exports = router;
