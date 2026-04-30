const { Client } = require('pg');
require('dotenv').config();

async function setup() {
  const client = new Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    database: 'postgres',
  });

  try {
    await client.connect();
    console.log('Terhubung ke PostgreSQL...');

    const dbName = process.env.DB_NAME || 'uts_task_manager';
    const checkDb = await client.query(`SELECT 1 FROM pg_database WHERE datname = '${dbName}'`);
    
    if (checkDb.rows.length === 0) {
      await client.query(`CREATE DATABASE ${dbName}`);
      console.log(`Database "${dbName}" berhasil dibuat.`);
    } else {
      console.log(`Database "${dbName}" sudah ada.`);
    }
    await client.end();

    const taskClient = new Client({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT,
      database: dbName,
    });

    await taskClient.connect();
    
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        is_completed BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    await taskClient.query(createTableQuery);
    console.log('Tabel "tasks" berhasil disiapkan.');
    
    await taskClient.end();
    console.log('Setup selesai! Silakan jalankan "npm run dev".');

  } catch (err) {
    console.error('Terjadi kesalahan saat setup:', err.message);
    console.log('\nTIP: Pastikan username & password di file .env sudah benar.');
    process.exit(1);
  }
}

setup();
