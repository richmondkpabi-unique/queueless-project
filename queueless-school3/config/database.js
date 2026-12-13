const { Pool } = require('pg');
require('dotenv').config();

// Connects directly to our local or cloud PostgreSQL database instance
const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

pool.on('connect', () => {
    console.log('🐘 PostgreSQL database pool connected successfully.');
});

module.exports = pool;