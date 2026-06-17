const bcrypt = require('bcryptjs');
const db = require('./db');

async function seed() {
  console.log('Seeding extended mock data...');
  try {
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('Admin@123!', salt);
    
    // Create an Admin User
    await db.query(`
      INSERT INTO users (name, email, password_hash, address, role) 
      VALUES ('Chief System Administrator', 'admin@gmail.com', $1, '123 Admin HQ, Cityville', 'SYSTEM_ADMIN')
      ON CONFLICT (email) DO NOTHING
    `, [password]);

    // Create Store Owners
    const owner1 = await db.query(`
      INSERT INTO users (name, email, password_hash, address, role) 
      VALUES ('Dedicated Store Owner One', 'owner1@gmail.com', $1, '456 Owner Ave, Townsville', 'STORE_OWNER')
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id
    `, [password]);

    const owner2 = await db.query(`
      INSERT INTO users (name, email, password_hash, address, role) 
      VALUES ('Passionate Store Owner Two', 'owner2@gmail.com', $1, '789 Business Blvd, Metro', 'STORE_OWNER')
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id
    `, [password]);

    // Create Normal Users
    const usersData = [
      ['Alice Normal User Name Here', 'alice@gmail.com', '111 Maple Street'],
      ['Bob Normal User Name Here', 'bob@gmail.com', '222 Oak Avenue'],
      ['Charlie Normal User Name Here', 'charlie@gmail.com', '333 Pine Road'],
      ['Diana Normal User Name Here', 'diana@gmail.com', '444 Cedar Lane'],
      ['Edward Normal User Name Here', 'edward@gmail.com', '555 Birch Blvd']
    ];

    const normalUserIds = [];
    for (const [name, email, address] of usersData) {
      const res = await db.query(`
        INSERT INTO users (name, email, password_hash, address, role) 
        VALUES ($1, $2, $3, $4, 'NORMAL_USER')
        ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id
      `, [name, email, password, address]);
      
      if (res.rows.length > 0) {
        normalUserIds.push(res.rows[0].id);
      } else {
        const fetchRes = await db.query('SELECT id FROM users WHERE email = $1', [email]);
        normalUserIds.push(fetchRes.rows[0].id);
      }
    }

    const owner1Id = owner1.rows[0]?.id || (await db.query('SELECT id FROM users WHERE email = $1', ['owner1@gmail.com'])).rows[0].id;
    const owner2Id = owner2.rows[0]?.id || (await db.query('SELECT id FROM users WHERE email = $1', ['owner2@gmail.com'])).rows[0].id;

    // Create Stores
    const storesData = [
      ['The Great Coffee Shop', 'contact@greatcoffee.com', '101 Brew Street', owner1Id],
      ['Tech Gadgets Central', 'hello@techgadgets.com', '202 Silicon Valley', owner1Id],
      ['Fresh Organic Grocery', 'support@freshgrocer.com', '303 Farmer Market', owner2Id],
      ['Urban Fashion Boutique', 'info@urbanfashion.com', '404 Style Avenue', owner2Id]
    ];

    const storeIds = [];
    for (const [name, email, address, ownerId] of storesData) {
      const res = await db.query(`
        INSERT INTO stores (name, email, address, owner_id) 
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name RETURNING id
      `, [name, email, address, ownerId]);

      if (res.rows.length > 0) {
        storeIds.push(res.rows[0].id);
      } else {
        const fetchRes = await db.query('SELECT id FROM stores WHERE email = $1', [email]);
        storeIds.push(fetchRes.rows[0].id);
      }
    }

    // Create Ratings
    const ratingsData = [
      // Alice ratings
      [normalUserIds[0], storeIds[0], 5],
      [normalUserIds[0], storeIds[1], 4],
      // Bob ratings
      [normalUserIds[1], storeIds[0], 4],
      [normalUserIds[1], storeIds[2], 5],
      [normalUserIds[1], storeIds[3], 3],
      // Charlie ratings
      [normalUserIds[2], storeIds[1], 5],
      [normalUserIds[2], storeIds[2], 4],
      // Diana ratings
      [normalUserIds[3], storeIds[0], 3],
      [normalUserIds[3], storeIds[3], 5],
      // Edward ratings
      [normalUserIds[4], storeIds[0], 5],
      [normalUserIds[4], storeIds[1], 5],
      [normalUserIds[4], storeIds[2], 5]
    ];

    for (const [userId, storeId, rating] of ratingsData) {
      await db.query(`
        INSERT INTO ratings (user_id, store_id, rating) 
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating
      `, [userId, storeId, rating]);
    }

    console.log('✅ Seed complete with multiple users, stores, and ratings!');
    console.log('--------------------------------------------------');
    console.log('Admin Login: admin@gmail.com / Admin@123!');
    console.log('Owner 1: owner1@gmail.com / Admin@123!');
    console.log('Owner 2: owner2@gmail.com / Admin@123!');
    console.log('Normal User 1: alice@gmail.com / Admin@123!');
    console.log('--------------------------------------------------');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to seed database.');
    console.error(err.message);
    process.exit(1);
  }
}

seed();
