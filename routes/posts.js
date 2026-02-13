const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { v4: uuidv4 } = require('uuid');

// Create post
router.post('/', async (req, res) => {
  const { userId, content, imageUrl } = req.body;
  const postId = uuidv4();

  try {
    await pool.query('INSERT INTO posts (id, user_id, content, image_url) VALUES ($1, $2, $3, $4)',
      [postId, userId, content, imageUrl]);
    res.json({ id: postId, userId, content, imageUrl });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error creating post');
  }
});

// Like a post
router.post('/:postId/like', async (req, res) => {
  const { userId } = req.body;
  const { postId } = req.params;

  try {
    await pool.query('INSERT INTO likes (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, postId]);
    res.json({ postId, userId, liked: true });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error liking post');
  }
});

// Repost a post
router.post('/:postId/repost', async (req, res) => {
  const { userId } = req.body;
  const { postId } = req.params;

  try {
    await pool.query('INSERT INTO reposts (user_id, post_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, postId]);
    res.json({ postId, userId, reposted: true });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error reposting');
  }
});

// Get feed for a user with pagination
router.get('/feed/:userId', async (req, res) => {
  const { userId } = req.params;
  const limit = parseInt(req.query.limit) || 20;       // number of posts per page
  const offset = parseInt(req.query.offset) || 0;      // optional offset for scrolling

  try {
    const { rows } = await pool.query(`
      SELECT p.*, u.username,
        COALESCE(likes_count, 0) AS likes,
        COALESCE(reposts_count, 0) AS reposts
      FROM posts p
      JOIN users u ON u.id = p.user_id
      -- Count likes and reposts using LEFT JOIN for efficiency
      LEFT JOIN (
        SELECT post_id, COUNT(*) AS likes_count
        FROM likes
        GROUP BY post_id
      ) l ON l.post_id = p.id
      LEFT JOIN (
        SELECT post_id, COUNT(*) AS reposts_count
        FROM reposts
        GROUP BY post_id
      ) r ON r.post_id = p.id
      WHERE p.user_id IN (
        SELECT following_id
        FROM followers
        WHERE user_id = $1
      )
      OR p.id IN (
        SELECT post_id
        FROM reposts
        WHERE user_id IN (
          SELECT following_id
          FROM followers
          WHERE user_id = $1
        )
      )
      ORDER BY p.created_at DESC
      LIMIT $2 OFFSET $3
    `, [userId, limit, offset]);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching feed');
  }
});

module.exports = router;
