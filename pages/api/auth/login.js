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

  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required',
      missingFields: {
        email: !email,
        password: !password
      }
    });
  }

  try {
    // Find user by email
    const users = await query(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    // Generic error message to prevent user enumeration
    const invalidCredentialsResponse = {
      success: false,
      message: 'Email ou mot de passe incorrect',
      field: 'credentials'
    };

    if (users.length === 0) {
      return res.status(401).json(invalidCredentialsResponse);
    }

    const user = users[0];
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    
    if (!isPasswordValid) {
      return res.status(401).json(invalidCredentialsResponse);
    }

    // Format user data for response
    const userData = {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.first_name || null,
      lastName: user.last_name || null,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    };
    
    // In a production app, you would create a session or JWT token here
    return res.status(200).json({
      success: true,
      message: 'Connexion réussie',
      user: userData
    });

  } catch (error) {
    console.error('Login error:', {
      message: error.message,
      code: error.code,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
    
    // Handle specific database errors
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        success: false,
        message: 'Service temporairement indisponible',
        code: 'SERVICE_UNAVAILABLE'
      });
    }

    // Default error response
    return res.status(500).json({
      success: false,
      message: 'Une erreur est survenue lors de la connexion',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      code: error.code || 'INTERNAL_SERVER_ERROR'
    });
  }
}
