const bcrypt = require('bcryptjs');
const db = require('./db');

async function fixPasswords() {
  try {
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash('Admin@123!', salt);
    
    await db.query('UPDATE users SET password_hash = $1', [password_hash]);
    console.log('✅ All passwords successfully reset to Admin@123!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error resetting passwords:', err.message);
    process.exit(1);
  }
}

fixPasswords();
