const bcrypt = require('bcryptjs');
const db = require('./db');

async function test() {
  try {
    const email = 'owner1@gmail.com';
    const user = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (user.rows.length === 0) {
      console.log('User not found in DB!');
    } else {
      console.log('User found:', user.rows[0].email);
      console.log('Hash in DB:', user.rows[0].password_hash);
      const isMatch = await bcrypt.compare('Admin@123!', user.rows[0].password_hash);
      console.log('Password match for Admin@123!:', isMatch);
    }
    
    const all = await db.query('SELECT email FROM users');
    console.log('All emails in DB:', all.rows.map(r => `"${r.email}"`));
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

test();
