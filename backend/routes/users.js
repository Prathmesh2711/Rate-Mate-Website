const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { check, validationResult } = require('express-validator');
const db = require('../db');
const { auth, authorize } = require('../middleware/auth');

// Add new user (Admin)
router.post('/', auth, authorize('SYSTEM_ADMIN'), [
  check('name', 'Name must be between 20 and 60 characters').isLength({ min: 20, max: 60 }),
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password must be 8-16 characters, include 1 uppercase, 1 special character')
    .isLength({ min: 8, max: 16 })
    .matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).*$/),
  check('address', 'Address must not exceed 400 characters').isLength({ max: 400 }),
  check('role', 'Valid role is required').isIn(['SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password, address, role } = req.body;
  try {
    const userCheck = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) return res.status(400).json({ message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    
    const newUser = await db.query(
      'INSERT INTO users (name, email, password_hash, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, role',
      [name, email, password_hash, address, role]
    );

    res.json(newUser.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get all users with store ratings if STORE_OWNER
router.get('/', auth, authorize('SYSTEM_ADMIN'), async (req, res) => {
  try {
    const query = `
      SELECT u.id, u.name, u.email, u.address, u.role, 
      COALESCE(AVG(r.rating), 0) as store_rating
      FROM users u
      LEFT JOIN stores s ON u.id = s.owner_id
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `;
    const users = await db.query(query);
    res.json(users.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Admin Dashboard stats
router.get('/stats', auth, authorize('SYSTEM_ADMIN'), async (req, res) => {
  try {
    const totalUsers = await db.query('SELECT COUNT(*) FROM users');
    const totalStores = await db.query('SELECT COUNT(*) FROM stores');
    const totalRatings = await db.query('SELECT COUNT(*) FROM ratings');
    
    res.json({
      totalUsers: parseInt(totalUsers.rows[0].count),
      totalStores: parseInt(totalStores.rows[0].count),
      totalRatings: parseInt(totalRatings.rows[0].count)
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
