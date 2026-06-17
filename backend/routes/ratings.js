const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const db = require('../db');
const { auth, authorize } = require('../middleware/auth');

// Submit or modify a rating (Normal User)
router.post('/', auth, authorize('NORMAL_USER'), [
  check('store_id', 'Store ID is required').isInt(),
  check('rating', 'Rating must be between 1 and 5').isInt({ min: 1, max: 5 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { store_id, rating } = req.body;
  const user_id = req.user.id;

  try {
    // Check if store exists
    const store = await db.query('SELECT * FROM stores WHERE id = $1', [store_id]);
    if (store.rows.length === 0) return res.status(404).json({ message: 'Store not found' });

    // Check if rating already exists
    const existingRating = await db.query('SELECT * FROM ratings WHERE user_id = $1 AND store_id = $2', [user_id, store_id]);

    if (existingRating.rows.length > 0) {
      // Update existing rating
      const updatedRating = await db.query(
        'UPDATE ratings SET rating = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 AND store_id = $3 RETURNING *',
        [rating, user_id, store_id]
      );
      return res.json({ message: 'Rating updated', rating: updatedRating.rows[0] });
    } else {
      // Insert new rating
      const newRating = await db.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3) RETURNING *',
        [user_id, store_id, rating]
      );
      return res.json({ message: 'Rating submitted', rating: newRating.rows[0] });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
