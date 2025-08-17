import mysql from 'mysql2/promise';
import dbConfig from '../config/db.config.js';

// Merge default config with environment overrides
const config = {
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  connectTimeout: 10000, // 10 seconds
  decimalNumbers: true,
  supportBigNumbers: true,
  multipleStatements: false
};

// Create a connection pool
let pool;

try {
  pool = mysql.createPool(config);
  console.log('Database connection pool created successfully with config:', {
    ...config,
    password: config.password ? '***' : '(empty)'
  });
  
  // Test the connection
  const connection = await pool.getConnection();
  console.log('Successfully connected to the database');
  await connection.ping();
  connection.release();
  console.log('Database ping successful');
} catch (error) {
  console.error('Failed to connect to the database:', {
    message: error.message,
    code: error.code,
    errno: error.errno,
    sqlState: error.sqlState,
    sqlMessage: error.sqlMessage
  });
  console.error('Connection config:', {
    ...config,
    password: config.password ? '***' : '(empty)'
  });
  process.exit(1); // Exit the process if we can't connect to the database
}

export async function query(sql, params = []) {
  let connection;
  try {
    connection = await pool.getConnection();
    const [rows] = await connection.execute(sql, params);
    return rows;
  } catch (error) {
    console.error('Database query error:', {
      error: error.message,
      sql: sql,
      params: params,
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
      sqlMessage: error.sqlMessage
    });
    
    // Create a more user-friendly error
    const dbError = new Error('Database operation failed');
    dbError.originalError = error;
    dbError.code = error.code;
    throw dbError;
  } finally {
    if (connection) {
      await connection.release();
    }
  }
}

export async function getConnection() {
  try {
    const connection = await pool.getConnection();
    return connection;
  } catch (error) {
    console.error('Failed to get database connection:', error);
    throw error;
  }
}

// Handle process termination
process.on('SIGINT', async () => {
  try {
    await pool.end();
    console.log('Database connection pool closed');    
  } catch (error) {
    console.error('Error closing database connections:', error);
  } finally {
    process.exit(0);
  }
});
