const express = require('express');
const router = express.Router();
const { check, validationResult } = require('express-validator');
const db = require('../db');
const { auth, authorize } = require('../middleware/auth');

// Add new store (Admin)
router.post('/', auth, authorize('SYSTEM_ADMIN'), [
  check('name', 'Name is required').not().isEmpty(),
  check('email', 'Please include a valid email').isEmail(),
  check('address', 'Address is required').not().isEmpty(),
  check('owner_id', 'Owner ID is required').isInt()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, address, owner_id } = req.body;
  try {
    const storeCheck = await db.query('SELECT * FROM stores WHERE email = $1', [email]);
    if (storeCheck.rows.length > 0) return res.status(400).json({ message: 'Store email already exists' });

    // Ensure owner is a STORE_OWNER
    const userCheck = await db.query('SELECT role FROM users WHERE id = $1', [owner_id]);
    if(userCheck.rows.length === 0 || userCheck.rows[0].role !== 'STORE_OWNER') {
        return res.status(400).json({ message: 'Owner must be a STORE_OWNER user' });
    }

    const newStore = await db.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email, address, owner_id]
    );

    res.json(newStore.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get all stores
router.get('/', auth, async (req, res) => {
  try {
    // Return store details with average rating
    // Also return current user's submitted rating if normal user
    const userId = req.user.id;
    
    const query = `
      SELECT s.id, s.name, s.email, s.address, 
      COALESCE(AVG(r.rating), 0) as overall_rating,
      (SELECT rating FROM ratings WHERE user_id = $1 AND store_id = s.id) as user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id
      ORDER BY s.name ASC
    `;
    const stores = await db.query(query, [userId]);
    res.json(stores.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Store Owner Dashboard - My Store
router.get('/my-store', auth, authorize('STORE_OWNER'), async (req, res) => {
  try {
    const store = await db.query('SELECT * FROM stores WHERE owner_id = $1', [req.user.id]);
    if (store.rows.length === 0) return res.status(404).json({ message: 'No store found for this owner' });
    
    const storeId = store.rows[0].id;

    // Get ratings
    const ratings = await db.query(`
      SELECT r.id, r.rating, u.name as user_name, u.email as user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = $1
      ORDER BY r.created_at DESC
    `, [storeId]);

    const avgRating = await db.query('SELECT AVG(rating) as average FROM ratings WHERE store_id = $1', [storeId]);

    res.json({
      store: store.rows[0],
      averageRating: avgRating.rows[0].average || 0,
      ratings: ratings.rows
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
