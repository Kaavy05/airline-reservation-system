// backend/db/connection.js
// This file creates and manages the Oracle DB connection pool.
// A pool is better than creating a new connection for every request.

const oracledb = require('oracledb');
require('dotenv').config();

// Use THIN mode - no Oracle Client libraries needed on your machine
oracledb.initOracleClient = undefined; // ensures thin mode is used

let pool;

async function initialize() {
  try {
    pool = await oracledb.createPool({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECT_STRING,
      poolMin: 2,
      poolMax: 10,
      poolIncrement: 1,
    });
    console.log('✅ Oracle DB connection pool created successfully');
  } catch (err) {
    console.error('❌ Failed to create Oracle connection pool:', err.message);
    process.exit(1); // Stop the server if DB fails to connect
  }
}

async function close() {
  if (pool) {
    await pool.close(0);
    console.log('Oracle DB pool closed');
  }
}

// Helper: run any SQL with automatic connection checkout & release
async function execute(sql, binds = [], opts = {}) {
  let connection;
  try {
    connection = await pool.getConnection();
    const result = await connection.execute(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT, // rows returned as plain JS objects
      autoCommit: true,
      ...opts,
    });
    return result;
  } finally {
    if (connection) {
      await connection.close(); // always release back to pool
    }
  }
}

module.exports = { initialize, close, execute };
