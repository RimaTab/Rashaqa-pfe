import { query } from '../../lib/db';

export default async function handler(req, res) {
  try {
    // Test the database connection
    const [result] = await query('SELECT 1 + 1 AS solution');
    
    res.status(200).json({
      success: true,
      message: 'Database connection successful',
      data: result
    });
  } catch (error) {
    console.error('Test connection error:', error);
    res.status(500).json({
      success: false,
      message: 'Database connection failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      code: error.code
    });
  }
}
