import { query } from '../../../lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  // Set content type to JSON
  res.setHeader('Content-Type', 'application/json');

  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false,
      message: 'Method not allowed',
      allowedMethods: ['POST']
    });
  }

  // Validate request body
  if (!req.body) {
    return res.status(400).json({
      success: false,
      message: 'Request body is required'
    });
  }

  const { username, email, password, firstName, lastName } = req.body;

  // Validate required fields
  if (!username || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username, email, and password are required',
      missingFields: {
        username: !username,
        email: !email,
        password: !password
      }
    });
  }

  try {
    // Check if user already exists
    const existingUser = await query(
      'SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1',
      [email, username]
    );

    if (existingUser.length > 0) {
      const isEmailMatch = existingUser[0].email === email;
      const errorResponse = { 
        success: false, 
        message: isEmailMatch ? 'Email already in use' : 'Username already taken',
        field: isEmailMatch ? 'email' : 'username',
        code: 'USER_EXISTS'
      };
      return res.status(409).json(errorResponse);
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
        field: 'password'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert new user
    const result = await query(
      `INSERT INTO users 
       (username, email, password_hash, first_name, last_name, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      [username, email, hashedPassword, firstName || null, lastName || null]
    );

    // Success response
    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      userId: result.insertId,
      user: {
        id: result.insertId,
        username,
        email,
        firstName: firstName || null,
        lastName: lastName || null
      }
    });

  } catch (error) {
    console.error('Signup error:', error);
    
    // Handle specific database errors
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      return res.status(500).json({
        success: false,
        message: 'Database access denied. Please check your database credentials.',
        code: 'DATABASE_ACCESS_DENIED'
      });
    }

    if (error.code === 'ER_BAD_DB_ERROR') {
      return res.status(500).json({
        success: false,
        message: 'Database does not exist. Please create the database first.',
        code: 'DATABASE_NOT_FOUND'
      });
    }

    // Default error response
    return res.status(500).json({
      success: false,
      message: 'An unexpected error occurred during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      code: error.code || 'INTERNAL_SERVER_ERROR'
    });
  }
}
