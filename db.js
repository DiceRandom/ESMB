const { Pool } = require('pg');
const Redis = require('ioredis');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',    // Docker maps container port to localhost
  database: 'social_db',
  password: 'postgres',
  port: 5432,
});

const redis = new Redis(); // default localhost:6379

module.exports = { pool, redis };
